import * as THREE from 'three';

export class ProceduralTextures {
  private static cache: Map<string, THREE.CanvasTexture> = new Map();

  // 1. Realistic Brick Wall Texture
  public static getBrickWall(): THREE.CanvasTexture {
    if (this.cache.has('brickWall')) return this.cache.get('brickWall')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Base mortar color
    ctx.fillStyle = '#cfc9bd';
    ctx.fillRect(0, 0, 512, 512);

    const rows = 16;
    const cols = 8;
    const rowHeight = 512 / rows;
    const colWidth = 512 / cols;

    for (let r = 0; r < rows; r++) {
      const isOffset = r % 2 === 1;
      const startX = isOffset ? -colWidth / 2 : 0;
      for (let c = 0; c < cols + 1; c++) {
        const x = startX + c * colWidth;
        const y = r * rowHeight;

        // Brick color variation (terracotta, warm beige-red, rust)
        const tone = 180 + Math.floor(Math.sin(r * 3 + c * 7) * 25);
        const red = Math.min(255, tone + 20);
        const green = Math.max(70, Math.floor(tone * 0.48));
        const blue = Math.max(50, Math.floor(tone * 0.38));

        ctx.fillStyle = `rgb(${red}, ${green}, ${blue})`;
        // Beveled brick with 3px mortar gap
        ctx.fillRect(x + 2, y + 2, colWidth - 4, rowHeight - 4);

        // Highlight top-left edge
        ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.fillRect(x + 2, y + 2, colWidth - 4, 2);
        ctx.fillRect(x + 2, y + 2, 2, rowHeight - 4);

        // Shadow bottom-right edge
        ctx.fillStyle = 'rgba(0, 0, 0, 0.2)';
        ctx.fillRect(x + 2, y + rowHeight - 4, colWidth - 4, 2);
        ctx.fillRect(x + colWidth - 4, y + 2, 2, rowHeight - 4);
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    this.cache.set('brickWall', tex);
    return tex;
  }

  // 2. Terracotta Clay Roof Tiles
  public static getRoofTile(): THREE.CanvasTexture {
    if (this.cache.has('roofTile')) return this.cache.get('roofTile')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#8f331f';
    ctx.fillRect(0, 0, 512, 512);

    const rows = 16;
    const tileHeight = 512 / rows;
    for (let r = 0; r < rows; r++) {
      const y = r * tileHeight;
      // Gradient for curved tile look
      const grad = ctx.createLinearGradient(0, y, 0, y + tileHeight);
      grad.addColorStop(0, '#c25338');
      grad.addColorStop(0.3, '#a33c24');
      grad.addColorStop(0.85, '#802612');
      grad.addColorStop(1, '#4f1609');

      ctx.fillStyle = grad;
      ctx.fillRect(0, y, 512, tileHeight - 3);

      // Shadow under overlap
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(0, y + tileHeight - 3, 512, 3);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    this.cache.set('roofTile', tex);
    return tex;
  }

  // 3. Realistic Wood Plank Texture
  public static getWoodPlank(): THREE.CanvasTexture {
    if (this.cache.has('woodPlank')) return this.cache.get('woodPlank')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#85502c';
    ctx.fillRect(0, 0, 512, 512);

    // Wood grain lines
    for (let i = 0; i < 200; i++) {
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(60, 30, 15, 0.25)' : 'rgba(170, 110, 60, 0.18)';
      ctx.lineWidth = 1 + Math.random() * 2;
      ctx.beginPath();
      const y = Math.random() * 512;
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(150, y + (Math.random() - 0.5) * 15, 350, y + (Math.random() - 0.5) * 15, 512, y);
      ctx.stroke();
    }

    // Plank seams
    ctx.fillStyle = 'rgba(25, 12, 5, 0.6)';
    for (let p = 0; p < 512; p += 64) {
      ctx.fillRect(0, p, 512, 2);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    this.cache.set('woodPlank', tex);
    return tex;
  }

  // 4. Realistic Mineral Water Bottle Label
  public static getBottleLabel(): THREE.CanvasTexture {
    if (this.cache.has('bottleLabel')) return this.cache.get('bottleLabel')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    // Translucent blue gradient band
    const grad = ctx.createLinearGradient(0, 0, 512, 0);
    grad.addColorStop(0, '#0284c7');
    grad.addColorStop(0.5, '#38bdf8');
    grad.addColorStop(1, '#0284c7');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Mountain silhouettes in white
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(180, 140);
    ctx.lineTo(256, 50);
    ctx.lineTo(332, 140);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#e0f2fe';
    ctx.beginPath();
    ctx.moveTo(130, 140);
    ctx.lineTo(190, 75);
    ctx.lineTo(240, 140);
    ctx.closePath();
    ctx.fill();

    // Brand typography
    ctx.fillStyle = '#0c4a6e';
    ctx.font = 'bold 36px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('AQUAVITA', 256, 175);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px Plus Jakarta Sans, sans-serif';
    ctx.fillText('AIR MINERAL ALAMI · 600 mL', 256, 205);

    // Recycling logo & barcode
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(410, 80, 70, 90);
    ctx.fillStyle = '#0f172a';
    for (let b = 415; b < 475; b += 4) {
      if (Math.sin(b * 5) > 0) ctx.fillRect(b, 85, 2, 80);
    }

    const tex = new THREE.CanvasTexture(canvas);
    this.cache.set('bottleLabel', tex);
    return tex;
  }

  // 5. Realistic Soda Can Label
  public static getCanLabel(): THREE.CanvasTexture {
    if (this.cache.has('canLabel')) return this.cache.get('canLabel')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    // Vibrant Red / Crimson gradient
    const grad = ctx.createLinearGradient(0, 0, 512, 0);
    grad.addColorStop(0, '#991b1b');
    grad.addColorStop(0.5, '#dc2626');
    grad.addColorStop(1, '#991b1b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    // Dynamic wave ribbon
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, 180);
    ctx.bezierCurveTo(150, 120, 350, 220, 512, 140);
    ctx.lineTo(512, 175);
    ctx.bezierCurveTo(350, 255, 150, 155, 0, 215);
    ctx.closePath();
    ctx.fill();

    // Brand name
    ctx.font = 'black italic 48px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('COLA FRESH', 256, 110);

    ctx.font = '600 16px Plus Jakarta Sans, sans-serif';
    ctx.fillStyle = '#fef08a';
    ctx.fillText('MINUMAN BERSODA DINGIN · 330 mL', 256, 145);

    const tex = new THREE.CanvasTexture(canvas);
    this.cache.set('canLabel', tex);
    return tex;
  }

  // 6. Realistic Snack Foil Packaging
  public static getSnackBag(): THREE.CanvasTexture {
    if (this.cache.has('snackBag')) return this.cache.get('snackBag')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Bright orange background with radial sheen
    const grad = ctx.createRadialGradient(256, 200, 20, 256, 256, 320);
    grad.addColorStop(0, '#fbbf24');
    grad.addColorStop(0.6, '#ea580c');
    grad.addColorStop(1, '#9a3412');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    // Metallic crimp patterns at top and bottom
    ctx.fillStyle = '#c2410c';
    for (let x = 0; x < 512; x += 12) {
      ctx.fillRect(x, 0, 6, 28);
      ctx.fillRect(x, 484, 6, 28);
    }

    // Snack Title
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 52px Outfit, sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = '#7c2d12';
    ctx.lineWidth = 8;
    ctx.strokeText('KERIPIK', 256, 140);
    ctx.fillText('KERIPIK', 256, 140);

    ctx.font = '800 38px Outfit, sans-serif';
    ctx.fillStyle = '#fef08a';
    ctx.strokeText('RENYAH!', 256, 185);
    ctx.fillText('RENYAH!', 256, 185);

    // Potato chips illustrations
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.ellipse(256, 280, 85, 50, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px Plus Jakarta Sans, sans-serif';
    ctx.fillText('Rasa Gurih Balado', 256, 370);

    const tex = new THREE.CanvasTexture(canvas);
    this.cache.set('snackBag', tex);
    return tex;
  }

  // 7. Realistic Ruled Notebook Paper
  public static getNotebookPaper(): THREE.CanvasTexture {
    if (this.cache.has('notebookPaper')) return this.cache.get('notebookPaper')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#fbfbfa';
    ctx.fillRect(0, 0, 512, 512);

    // Blue horizontal lines
    ctx.strokeStyle = '#bae6fd';
    ctx.lineWidth = 1.5;
    for (let y = 40; y < 512; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }

    // Red left margin line
    ctx.strokeStyle = '#fca5a5';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(70, 0);
    ctx.lineTo(70, 512);
    ctx.stroke();

    // Handwritten school math notes & text
    ctx.fillStyle = '#1e3a8a';
    ctx.font = '16px "Courier New", monospace';
    ctx.fillText('Tugas IPA: Ekosistem Sekolah', 85, 60);
    ctx.font = '13px "Courier New", monospace';
    ctx.fillText('1. Daur Ulang Kertas & Plastik', 85, 108);
    ctx.fillText('2. Kompos Organik Daun Kering', 85, 132);
    ctx.fillText('3. Pengurangan Emisi Plastik', 85, 156);
    ctx.fillText('Luas Area = 40m x 40m = 1600 m2', 85, 204);

    const tex = new THREE.CanvasTexture(canvas);
    this.cache.set('notebookPaper', tex);
    return tex;
  }

  // 8. Indonesian Batik Shirt Pattern for Teachers
  public static getBatikPattern(): THREE.CanvasTexture {
    if (this.cache.has('batik')) return this.cache.get('batik')!;

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    // Rich earthy brown/golden batik background
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, 0, 256, 256);

    // Parang diagonal motifs
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 4;
    for (let i = -256; i < 512; i += 32) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 256, 256);
      ctx.stroke();

      // Circular ornamental dots
      ctx.fillStyle = '#fef08a';
      for (let d = 0; d < 256; d += 32) {
        ctx.beginPath();
        ctx.arc(i + d, d, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    this.cache.set('batik', tex);
    return tex;
  }

  // 9. Realistic Expressive Face Texture with Gender/Archetype Characteristics
  public static getFaceTexture(
    skinTone: string = '#f5c697',
    faceType: 'boy' | 'girl' | 'teacher' | 'grandpa' | 'mother' | 'father' | 'kid' = 'boy'
  ): THREE.CanvasTexture {
    const key = `face_${skinTone}_${faceType}`;
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // 1. Precise solid skin base matching head & body materials exactly
    ctx.fillStyle = skinTone;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle natural facial warmth (no pale mask or bleaching)
    const warmthGrad = ctx.createRadialGradient(256, 260, 40, 256, 260, 240);
    warmthGrad.addColorStop(0, 'rgba(255, 245, 235, 0.05)');
    warmthGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = warmthGrad;
    ctx.fillRect(0, 0, 512, 512);

    // 2. Rosy cheeks / blush
    const drawBlush = (cx: number, cy: number, intensity: number = 0.3) => {
      const blushGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, 46);
      blushGrad.addColorStop(0, `rgba(244, 63, 94, ${intensity})`);
      blushGrad.addColorStop(0.65, `rgba(244, 63, 94, ${intensity * 0.35})`);
      blushGrad.addColorStop(1, 'rgba(244, 63, 94, 0)');
      ctx.fillStyle = blushGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, 46, 0, Math.PI * 2);
      ctx.fill();
    };

    if (faceType === 'girl' || faceType === 'mother') {
      drawBlush(115, 305, 0.35);
      drawBlush(397, 305, 0.35);
    } else if (faceType === 'kid') {
      drawBlush(115, 305, 0.42);
      drawBlush(397, 305, 0.42);
    } else if (faceType === 'boy') {
      drawBlush(115, 305, 0.20);
      drawBlush(397, 305, 0.20);
    }

    // 3. Eyebrows
    ctx.strokeStyle = faceType === 'grandpa' ? '#94a3b8' : '#18181b';
    ctx.lineWidth = (faceType === 'girl' || faceType === 'mother') ? 7 : (faceType === 'grandpa' || faceType === 'father') ? 11 : faceType === 'kid' ? 8 : 10;
    ctx.lineCap = 'round';

    if (faceType === 'girl' || faceType === 'mother') {
      // Graceful feminine arched brows
      ctx.beginPath();
      ctx.moveTo(95, 175);
      ctx.quadraticCurveTo(155, 150, 215, 180);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(297, 180);
      ctx.quadraticCurveTo(357, 150, 417, 175);
      ctx.stroke();
    } else if (faceType === 'grandpa') {
      // Gentle bushy elder brows
      ctx.beginPath();
      ctx.moveTo(90, 185);
      ctx.quadraticCurveTo(150, 170, 210, 195);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(302, 195);
      ctx.quadraticCurveTo(362, 170, 422, 185);
      ctx.stroke();
    } else if (faceType === 'kid') {
      // Cheerful high-arched kid brows
      ctx.beginPath();
      ctx.moveTo(95, 168);
      ctx.quadraticCurveTo(155, 142, 215, 172);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(297, 172);
      ctx.quadraticCurveTo(357, 142, 417, 168);
      ctx.stroke();
    } else {
      // Youthful boy / father / teacher brows
      ctx.beginPath();
      ctx.moveTo(90, 180);
      ctx.quadraticCurveTo(150, 160, 210, 185);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(302, 185);
      ctx.quadraticCurveTo(362, 160, 422, 180);
      ctx.stroke();
    }

    // 4. Large Expressive Stylized Eyes
    const drawEye = (cx: number, cy: number, isRight: boolean) => {
        // Sclera
        ctx.save();
        ctx.beginPath();
        ctx.ellipse(cx, cy, 46, 32, 0, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.clip();

        // Top eye shadow inside sclera
        ctx.fillStyle = 'rgba(148, 163, 184, 0.25)';
        ctx.fillRect(cx - 50, cy - 35, 100, 24);

        // Iris gradient
        const irisGrad = ctx.createLinearGradient(cx, cy - 25, cx, cy + 25);
        irisGrad.addColorStop(0, '#1c1917');
        irisGrad.addColorStop(0.5, '#451a03');
        irisGrad.addColorStop(1, faceType === 'girl' ? '#047857' : '#92400e');
        ctx.fillStyle = irisGrad;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 27, 27, 0, 0, Math.PI * 2);
        ctx.fill();

        // Pupil
        ctx.fillStyle = '#09090b';
        ctx.beginPath();
        ctx.arc(cx, cy, 14, 0, Math.PI * 2);
        ctx.fill();

        // Catchlights
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(cx - 9, cy - 9, 8, 8, -Math.PI / 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(cx + 8, cy + 7, 4.5, 0, Math.PI * 2);
        ctx.fill();

        if (faceType === 'girl' || faceType === 'mother') {
          ctx.beginPath();
          ctx.arc(cx - 3, cy + 12, 3, 0, Math.PI * 2);
          ctx.fill();
        } else if (faceType === 'kid') {
          // Extra big sparkling catchlight for kid
          ctx.beginPath();
          ctx.arc(cx - 5, cy + 11, 4, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();

        // Eyelash contour
        ctx.strokeStyle = '#09090b';
        ctx.lineWidth = (faceType === 'girl' || faceType === 'mother') ? 11 : 9;
        ctx.lineCap = 'round';
        ctx.beginPath();
        if (!isRight) {
          ctx.moveTo(cx - 48, cy + 4);
          ctx.quadraticCurveTo(cx - 10, cy - 32, cx + 46, cy - 10);
        } else {
          ctx.moveTo(cx - 46, cy - 10);
          ctx.quadraticCurveTo(cx + 10, cy - 32, cx + 48, cy + 4);
        }
        ctx.stroke();

        // Extra fluttering feminine lashes for girl & mother
        if (faceType === 'girl' || faceType === 'mother') {
          ctx.lineWidth = 4.5;
          if (!isRight) {
            ctx.beginPath();
            ctx.moveTo(cx - 44, cy - 2);
            ctx.lineTo(cx - 58, cy - 12);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(cx - 32, cy - 20);
            ctx.lineTo(cx - 42, cy - 32);
            ctx.stroke();
          } else {
            ctx.beginPath();
            ctx.moveTo(cx + 44, cy - 2);
            ctx.lineTo(cx + 58, cy - 12);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(cx + 32, cy - 20);
            ctx.lineTo(cx + 42, cy - 32);
            ctx.stroke();
          }
        }

        // Subtle lower lash line
        ctx.strokeStyle = 'rgba(24, 24, 27, 0.4)';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(cx, cy + 8, 38, 0.25 * Math.PI, 0.75 * Math.PI);
        ctx.stroke();
      };

      drawEye(150, 235, false);
      drawEye(362, 235, true);

    // 5. Glasses for Teacher and Grandpa
    if (faceType === 'teacher') {
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 6;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';

      // Left lens frame
      ctx.beginPath();
      ctx.roundRect(85, 185, 130, 95, 14);
      ctx.stroke();
      ctx.fill();

      // Right lens frame
      ctx.beginPath();
      ctx.roundRect(297, 185, 130, 95, 14);
      ctx.stroke();
      ctx.fill();

      // Bridge
      ctx.beginPath();
      ctx.moveTo(215, 225);
      ctx.quadraticCurveTo(256, 215, 297, 225);
      ctx.stroke();

      // Lens gleam
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(110, 200);
      ctx.lineTo(135, 200);
      ctx.moveTo(322, 200);
      ctx.lineTo(347, 200);
      ctx.stroke();
    } else if (faceType === 'grandpa') {
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 5;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';

      // Left round lens
      ctx.beginPath();
      ctx.arc(150, 235, 54, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fill();

      // Right round lens
      ctx.beginPath();
      ctx.arc(362, 235, 54, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fill();

      // Bridge
      ctx.beginPath();
      ctx.moveTo(204, 232);
      ctx.quadraticCurveTo(256, 218, 308, 232);
      ctx.stroke();

      // Crow's feet laugh lines
      ctx.strokeStyle = 'rgba(120, 53, 15, 0.35)';
      ctx.lineWidth = 3;
      [-1, 1].forEach(dir => {
        const ox = dir === -1 ? 75 : 437;
        ctx.beginPath();
        ctx.moveTo(ox, 225);
        ctx.lineTo(ox - dir * 18, 215);
        ctx.moveTo(ox, 235);
        ctx.lineTo(ox - dir * 22, 235);
        ctx.moveTo(ox, 245);
        ctx.lineTo(ox - dir * 18, 255);
        ctx.stroke();
      });
    }

    // 6. Nose
    ctx.strokeStyle = 'rgba(180, 83, 9, 0.45)';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(256, 255);
    ctx.lineTo(248, 298);
    ctx.lineTo(264, 298);
    ctx.stroke();

    // 7. Mustache for Grandpa and Father
    if (faceType === 'grandpa') {
      ctx.fillStyle = '#cbd5e1';
      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(256, 318);
      ctx.quadraticCurveTo(210, 310, 160, 345);
      ctx.quadraticCurveTo(210, 365, 256, 335);
      ctx.quadraticCurveTo(302, 365, 352, 345);
      ctx.quadraticCurveTo(302, 310, 256, 318);
      ctx.fill();
      ctx.stroke();
    } else if (faceType === 'father') {
      // Classic neat Indonesian dad mustache (kumis rapi hitam khas bapak-bapak)
      ctx.fillStyle = '#18181b';
      ctx.beginPath();
      ctx.moveTo(256, 312);
      ctx.quadraticCurveTo(215, 308, 175, 330);
      ctx.quadraticCurveTo(215, 342, 256, 324);
      ctx.quadraticCurveTo(297, 342, 337, 330);
      ctx.quadraticCurveTo(297, 308, 256, 312);
      ctx.fill();
    }

    // 8. Cheerful Mouth / Smile
    ctx.strokeStyle = (faceType === 'girl' || faceType === 'mother') ? '#be123c' : '#9f1239';
    ctx.lineWidth = (faceType === 'girl' || faceType === 'mother') ? 9 : 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    const mouthY = faceType === 'grandpa' ? 365 : faceType === 'father' ? 352 : 345;
    const mouthR = faceType === 'grandpa' ? 42 : faceType === 'kid' ? 56 : 50;
    ctx.arc(256, mouthY, mouthR, 0.16 * Math.PI, 0.84 * Math.PI, false);
    ctx.stroke();

    if (faceType === 'girl' || faceType === 'mother') {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(256, 392, 4.5, 0, Math.PI * 2);
      ctx.fill();
    } else if (faceType === 'kid') {
      // Cheerful open kid grin with cute teeth
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(256, mouthY + 12, 18, 0.1 * Math.PI, 0.9 * Math.PI, false);
      ctx.fill();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.cache.set(key, tex);
    return tex;
  }

  // Indonesian Housewife Daster (Daster Batik Ibu-Ibu Rumah Tangga)
  public static getDasterIbuPattern(): THREE.CanvasTexture {
    if (this.cache.has('dasterIbu')) return this.cache.get('dasterIbu')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Rich warm maroon / terracotta base
    ctx.fillStyle = '#831843';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle fabric weave texture
    ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
    for (let y = 0; y < 512; y += 4) {
      ctx.fillRect(0, y, 512, 2);
    }

    // Repeating Indonesian Batik floral & leaf motifs
    const gridSize = 64;
    for (let gx = 0; gx < 512; gx += gridSize) {
      for (let gy = 0; gy < 512; gy += gridSize) {
        const cx = gx + gridSize / 2;
        const cy = gy + gridSize / 2;
        const isAlt = ((gx / gridSize) + (gy / gridSize)) % 2 === 0;

        if (isAlt) {
          // Blooming flower motif (golden yellow & cream)
          ctx.fillStyle = '#fde047';
          for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 4) {
            const px = cx + Math.cos(angle) * 14;
            const py = cy + Math.sin(angle) * 14;
            ctx.beginPath();
            ctx.arc(px, py, 6.5, 0, Math.PI * 2);
            ctx.fill();
          }
          // Flower center
          ctx.fillStyle = '#b45309';
          ctx.beginPath();
          ctx.arc(cx, cy, 7, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#fef3c7';
          ctx.beginPath();
          ctx.arc(cx, cy, 3, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Flowing batik leaf & vine flourishes
          ctx.strokeStyle = '#d97706';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.moveTo(cx - 16, cy);
          ctx.quadraticCurveTo(cx, cy - 16, cx + 16, cy);
          ctx.quadraticCurveTo(cx, cy + 16, cx - 16, cy);
          ctx.stroke();

          // Small white cecek (dots)
          ctx.fillStyle = '#f8fafc';
          ctx.beginPath();
          ctx.arc(cx, cy, 3, 0, Math.PI * 2);
          ctx.arc(cx - 12, cy - 12, 2, 0, Math.PI * 2);
          ctx.arc(cx + 12, cy + 12, 2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.cache.set('dasterIbu', tex);
    return tex;
  }

  // Indonesian Father Sarung Tenun (Sarung Rumahan Bapak Kotak-Kotak)
  public static getSarungBapakPattern(): THREE.CanvasTexture {
    if (this.cache.has('sarungBapak')) return this.cache.get('sarungBapak')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Deep classic emerald green sarung base
    ctx.fillStyle = '#064e3b';
    ctx.fillRect(0, 0, 512, 512);

    // Dark grid boxes (navy/forest green weave)
    const step = 64;
    for (let x = 0; x < 512; x += step) {
      for (let y = 0; y < 512; y += step) {
        if (((x / step) + (y / step)) % 2 === 0) {
          ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
          ctx.fillRect(x, y, step, step);
        }
      }
    }

    // Horizontal & vertical sarung stripes (cream, gold, white, black)
    for (let c = 0; c < 512; c += step) {
      // Golden line
      ctx.fillStyle = 'rgba(245, 158, 11, 0.65)';
      ctx.fillRect(c + 4, 0, 4, 512);
      ctx.fillRect(0, c + 4, 512, 4);

      // Cream double line
      ctx.fillStyle = 'rgba(254, 243, 199, 0.85)';
      ctx.fillRect(c + 12, 0, 2, 512);
      ctx.fillRect(0, c + 12, 512, 2);

      // Crisp white accent line
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.fillRect(c + step / 2, 0, 2.5, 512);
      ctx.fillRect(0, c + step / 2, 512, 2.5);

      // Deep dark dividing border
      ctx.fillStyle = 'rgba(9, 9, 11, 0.5)';
      ctx.fillRect(c, 0, 1.5, 512);
      ctx.fillRect(0, c, 512, 1.5);
    }

    // Tumpal bottom border band (characteristic Indonesian sarung design)
    ctx.fillStyle = 'rgba(180, 83, 9, 0.8)';
    ctx.fillRect(0, 460, 512, 16);
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(0, 480, 512, 6);

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.cache.set('sarungBapak', tex);
    return tex;
  }

  // Children's Bright Graphic T-Shirt (Kaos Anak Kecil Santai)
  public static getKaosAnakPattern(): THREE.CanvasTexture {
    if (this.cache.has('kaosAnak')) return this.cache.get('kaosAnak')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Cheerful bright sunny yellow tee
    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle cotton knit texture
    ctx.fillStyle = 'rgba(0, 0, 0, 0.04)';
    for (let y = 0; y < 512; y += 4) {
      ctx.fillRect(0, y, 512, 2);
    }

    // Cute graphic on chest (center at 256, 256)
    // White circular emblem background
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(256, 256, 110, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 8;
    ctx.stroke();

    // Cute smiling star / sun graphic in center
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    // Star center
    ctx.arc(256, 256, 60, 0, Math.PI * 2);
    ctx.fill();

    // Sun rays
    for (let i = 0; i < 8; i++) {
      const angle = (i * Math.PI) / 4;
      const rx = 256 + Math.cos(angle) * 78;
      const ry = 256 + Math.sin(angle) * 78;
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(rx, ry, 14, 0, Math.PI * 2);
      ctx.fill();
    }

    // Happy smiling face on sun
    // Eyes
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(238, 246, 7, 0, Math.PI * 2);
    ctx.arc(274, 246, 7, 0, Math.PI * 2);
    ctx.fill();

    // Big happy smile
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(256, 256, 22, 0.15 * Math.PI, 0.85 * Math.PI, false);
    ctx.stroke();

    // Rosy cheeks
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(230, 260, 6, 0, Math.PI * 2);
    ctx.arc(282, 260, 6, 0, Math.PI * 2);
    ctx.fill();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.cache.set('kaosAnak', tex);
    return tex;
  }

  // 10. Authentic Braided Nylon Basketball Net Texture (Diamond Mesh with alpha transparency)
  public static getBasketballNetTexture(): THREE.CanvasTexture {
    if (this.cache.has('basketballNet')) return this.cache.get('basketballNet')!;

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    // Transparent background
    ctx.clearRect(0, 0, 256, 256);

    // Top loop attachments (where net loops connect under rim)
    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';

    const loopCount = 8;
    const loopW = 256 / loopCount;
    for (let i = 0; i < loopCount; i++) {
      const lx = i * loopW;
      ctx.beginPath();
      ctx.moveTo(lx + 3, 2);
      ctx.quadraticCurveTo(lx + loopW / 2, 22, lx + loopW - 3, 2);
      ctx.stroke();
    }

    // Diamond net grid lines
    const diamondsY = 6;
    const diamondsX = 8;
    const stepY = (256 - 22) / diamondsY;
    const stepX = 256 / diamondsX;

    // Soft subtle shadow for 3D depth of braided cords
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.4)';
    ctx.lineWidth = 4.5;
    for (let row = 0; row < diamondsY; row++) {
      const y1 = 22 + row * stepY;
      const y2 = y1 + stepY;
      for (let col = 0; col <= diamondsX; col++) {
        const x1 = col * stepX;
        const x2 = x1 + stepX / 2;
        const x3 = x1 - stepX / 2;

        ctx.beginPath();
        ctx.moveTo(x1 + 1, y1 + 1);
        ctx.lineTo(x2 + 1, y2 + 1);
        ctx.moveTo(x1 + 1, y1 + 1);
        ctx.lineTo(x3 + 1, y2 + 1);
        ctx.stroke();
      }
    }

    // Crisp white braided nylon cords
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.2;
    for (let row = 0; row < diamondsY; row++) {
      const y1 = 22 + row * stepY;
      const y2 = y1 + stepY;
      for (let col = 0; col <= diamondsX; col++) {
        const x1 = col * stepX;
        const x2 = x1 + stepX / 2;
        const x3 = x1 - stepX / 2;

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.moveTo(x1, y1);
        ctx.lineTo(x3, y2);
        ctx.stroke();
      }
    }

    // Braided knot junctions
    ctx.fillStyle = '#f1f5f9';
    for (let row = 0; row <= diamondsY; row++) {
      const y = 22 + row * stepY;
      const xOffset = row % 2 === 0 ? 0 : stepX / 2;
      for (let col = 0; col <= diamondsX; col++) {
        const x = col * stepX + xOffset;
        ctx.beginPath();
        ctx.arc(x, y, 2.8, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.repeat.set(2, 1);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.cache.set('basketballNet', tex);
    return tex;
  }

  // 11. Official Regulation Pebbled Basketball Texture
  public static getBasketballTexture(): THREE.CanvasTexture {
    if (this.cache.has('basketball')) return this.cache.get('basketball')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    // Rich leather orange base
    ctx.fillStyle = '#ea580c';
    ctx.fillRect(0, 0, 512, 256);

    // Fine pebbled grip texture
    const imgData = ctx.getImageData(0, 0, 512, 256);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      const noise = (Math.random() - 0.5) * 26;
      data[i] = Math.min(255, Math.max(0, data[i] + noise));
      data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + noise * 0.7));
      data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + noise * 0.4));
    }
    ctx.putImageData(imgData, 0, 0);

    // Black regulation indented ribs / channels
    ctx.strokeStyle = '#18181b';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';

    // Horizontal center equator channel
    ctx.beginPath();
    ctx.moveTo(0, 128);
    ctx.lineTo(512, 128);
    ctx.stroke();

    // Vertical seam lines
    ctx.beginPath();
    ctx.moveTo(128, 0);
    ctx.lineTo(128, 256);
    ctx.moveTo(384, 0);
    ctx.lineTo(384, 256);
    ctx.stroke();

    // Curved parabolic basketball channels
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(256, 128, 90, 110, 0, 0, Math.PI * 2);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.ClampToEdgeWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    this.cache.set('basketball', tex);
    return tex;
  }

  // 12. Crisp High-DPI Nameplate Badge
  public static getNameplate(name: string, role: string): THREE.CanvasTexture {
    const key = `nameplate_${name}_${role}`;
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 160;
    const ctx = canvas.getContext('2d')!;

    // Rounded background pill
    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
    ctx.lineWidth = 6;

    const r = 24;
    const w = 500;
    const h = 148;
    const x = 6;
    const y = 6;

    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Green Eco-Dot
    ctx.fillStyle = '#10b981';
    ctx.beginPath();
    ctx.arc(42, 58, 12, 0, Math.PI * 2);
    ctx.fill();

    // Name text
    ctx.font = 'bold 44px Outfit, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(name, 68, 58);

    // Role text
    ctx.font = '500 28px Plus Jakarta Sans, sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(role, 68, 108);

    const tex = new THREE.CanvasTexture(canvas);
    this.cache.set(key, tex);
    return tex;
  }

  // 13. High-Contrast Waste Bin Label Sign
  public static getBinSign(name: string, category: string, hexColor: string): THREE.CanvasTexture {
    const key = `binsign_${name}_${category}`;
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 160;
    const ctx = canvas.getContext('2d')!;

    // Clean white plate with category-colored border and banner
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 256, 160);

    // Header banner with bin category color
    ctx.fillStyle = hexColor;
    ctx.fillRect(0, 0, 256, 46);

    // Border
    ctx.strokeStyle = hexColor;
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, 250, 154);

    // Header banner text
    ctx.font = 'bold 24px Outfit, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SAMPAH', 128, 23);

    // Main bin name
    ctx.font = 'bold 36px Outfit, sans-serif';
    ctx.fillStyle = hexColor;
    ctx.fillText(name.toUpperCase(), 128, 88);

    // Subtitle indicator
    ctx.font = '600 16px Plus Jakarta Sans, sans-serif';
    ctx.fillStyle = '#475569';
    const sub = category === 'organik' ? 'DAUN • SISA MAKANAN'
      : category === 'kertas' ? 'KERTAS • BUKU • KARDUS'
      : category === 'plastik' ? 'BOTOL • GELAS PLASTIK'
      : 'LOGAM • KALENG • KEMASAN';
    ctx.fillText(sub, 128, 130);

    const tex = new THREE.CanvasTexture(canvas);
    this.cache.set(key, tex);
    return tex;
  }

  // 14. Smooth High-Altitude Sky Gradient
  public static getSkyGradient(): THREE.CanvasTexture {
    if (this.cache.has('skyGradient')) return this.cache.get('skyGradient')!;

    const canvas = document.createElement('canvas');
    canvas.width = 128;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Vertical atmospheric gradient from zenith to horizon
    const grad = ctx.createLinearGradient(0, 0, 0, 512);
    grad.addColorStop(0.0, '#0369a1');   // Deep azure zenith
    grad.addColorStop(0.35, '#0284c7');  // Sky blue
    grad.addColorStop(0.65, '#38bdf8');  // Cerulean mid-sky
    grad.addColorStop(0.85, '#93c5fd');  // Soft atmospheric haze
    grad.addColorStop(1.0, '#fed7aa');   // Warm golden horizon glow

    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 512);

    const tex = new THREE.CanvasTexture(canvas);
    this.cache.set('skyGradient', tex);
    return tex;
  }

  // 15. Radiant Glowing Sun Corona Flare
  public static getSunCoronaTexture(): THREE.CanvasTexture {
    if (this.cache.has('sunCorona')) return this.cache.get('sunCorona')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Soft multi-stage radial corona flare
    const rad = ctx.createRadialGradient(256, 256, 8, 256, 256, 250);
    rad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
    rad.addColorStop(0.12, 'rgba(254, 240, 138, 0.95)');
    rad.addColorStop(0.3, 'rgba(253, 224, 71, 0.7)');
    rad.addColorStop(0.55, 'rgba(251, 146, 60, 0.35)');
    rad.addColorStop(0.8, 'rgba(239, 68, 68, 0.1)');
    rad.addColorStop(1.0, 'rgba(239, 68, 68, 0)');

    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle 8-point sun lens star flare
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      const angle = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(256 - Math.cos(angle) * 230, 256 - Math.sin(angle) * 230);
      ctx.lineTo(256 + Math.cos(angle) * 230, 256 + Math.sin(angle) * 230);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    this.cache.set('sunCorona', tex);
    return tex;
  }

  // 16. School Clock Face
  public static getSchoolClockTexture(): THREE.CanvasTexture {
    if (this.cache.has('schoolClock')) return this.cache.get('schoolClock')!;

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    // Gold brass rim
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.arc(128, 128, 124, 0, Math.PI * 2);
    ctx.fill();

    // White dial face
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath();
    ctx.arc(128, 128, 112, 0, Math.PI * 2);
    ctx.fill();

    // Hour tick marks
    ctx.fillStyle = '#0f172a';
    for (let i = 0; i < 12; i++) {
      const angle = (i * Math.PI) / 6;
      const x1 = 128 + Math.cos(angle) * 92;
      const y1 = 128 + Math.sin(angle) * 92;
      const x2 = 128 + Math.cos(angle) * 104;
      const y2 = 128 + Math.sin(angle) * 104;
      ctx.lineWidth = i % 3 === 0 ? 5 : 2.5;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    // Hands at 08:15 (Morning school time)
    ctx.strokeStyle = '#0f172a';
    ctx.lineCap = 'round';

    // Hour hand
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(128, 128);
    const hrAngle = -Math.PI / 6;
    ctx.lineTo(128 + Math.cos(hrAngle) * 52, 128 + Math.sin(hrAngle) * 52);
    ctx.stroke();

    // Minute hand
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(128, 128);
    const minAngle = Math.PI / 6;
    ctx.lineTo(128 + Math.cos(minAngle) * 78, 128 + Math.sin(minAngle) * 78);
    ctx.stroke();

    // Center pin
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.arc(128, 128, 7, 0, Math.PI * 2);
    ctx.fill();

    const tex = new THREE.CanvasTexture(canvas);
    this.cache.set('schoolClock', tex);
    return tex;
  }

  // 17. Official School Adiwiyata Banner
  public static getSchoolBanner(): THREE.CanvasTexture {
    if (this.cache.has('schoolBanner')) return this.cache.get('schoolBanner')!;

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 192;
    const ctx = canvas.getContext('2d')!;

    // Clean emerald gradient backdrop with gold border
    const grad = ctx.createLinearGradient(0, 0, 1024, 0);
    grad.addColorStop(0, '#047857');
    grad.addColorStop(0.5, '#059669');
    grad.addColorStop(1, '#047857');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 192);

    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, 1012, 180);

    // Title
    ctx.font = 'bold 50px Outfit, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SMK NEGERI 1 TUNAS ADIWIYATA', 512, 64);

    // Subtitle
    ctx.font = '600 28px Plus Jakarta Sans, sans-serif';
    ctx.fillStyle = '#a7f3d0';
    ctx.fillText('SEKOLAH BERSIH, INDAH, SEHAT & BERBUDAYA LINGKUNGAN', 512, 126);

    const tex = new THREE.CanvasTexture(canvas);
    this.cache.set('schoolBanner', tex);
    return tex;
  }

  // 18. Grand Park Archway Banner
  public static getParkArchBanner(): THREE.CanvasTexture {
    if (this.cache.has('parkArchBanner')) return this.cache.get('parkArchBanner')!;

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    // Forest green rich gradient with gold filigree frame
    const grad = ctx.createLinearGradient(0, 0, 1024, 256);
    grad.addColorStop(0, '#064e3b');
    grad.addColorStop(0.5, '#047857');
    grad.addColorStop(1, '#064e3b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 256);

    // Double Gold Border
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, 1008, 240);

    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, 988, 220);

    // Top Header Icon & Welcome
    ctx.font = 'bold 30px Plus Jakarta Sans, sans-serif';
    ctx.fillStyle = '#fde68a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SELAMAT DATANG DI', 512, 54);

    // Main Title
    ctx.font = '900 68px Outfit, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    ctx.fillText('🌿 TAMAN KOTA CERIA 🌺', 512, 126);
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    // Subtitle Badge
    ctx.font = 'bold 28px Plus Jakarta Sans, sans-serif';
    ctx.fillStyle = '#a7f3d0';
    ctx.fillText('KAWASAN KONSERVASI HIJAU & REKREASI KELUARGA', 512, 196);

    const tex = new THREE.CanvasTexture(canvas);
    this.cache.set('parkArchBanner', tex);
    return tex;
  }

  // 19. Street Direction Signpost
  public static getStreetSign(): THREE.CanvasTexture {
    if (this.cache.has('streetSign')) return this.cache.get('streetSign')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    // Standard Indonesian highway green
    ctx.fillStyle = '#15803d';
    ctx.fillRect(0, 0, 512, 256);

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, 500, 244);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px Outfit, sans-serif';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText('➡ TAMAN KOTA', 32, 60);

    ctx.font = '22px Plus Jakarta Sans, sans-serif';
    ctx.fillStyle = '#bbf7d0';
    ctx.fillText('   Pintu Masuk Utama (80m)', 32, 98);

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(24, 130);
    ctx.lineTo(488, 130);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 32px Outfit, sans-serif';
    ctx.fillText('⬅ SMK/SMA ADIWIYATA 01', 32, 168);

    ctx.font = '22px Plus Jakarta Sans, sans-serif';
    ctx.fillStyle = '#bbf7d0';
    ctx.fillText('   Area Sekolah Hijau', 32, 206);

    const tex = new THREE.CanvasTexture(canvas);
    this.cache.set('streetSign', tex);
    return tex;
  }

  // 20. School Gate Grand Entrance Arch Banner
  public static getSchoolGateArchBanner(): THREE.CanvasTexture {
    if (this.cache.has('schoolGateArchBanner')) return this.cache.get('schoolGateArchBanner')!;

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    // Forest green rich gradient with gold frame
    const grad = ctx.createLinearGradient(0, 0, 1024, 256);
    grad.addColorStop(0, '#064e3b');
    grad.addColorStop(0.5, '#047857');
    grad.addColorStop(1, '#064e3b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1024, 256);

    // Double Gold Border
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, 1008, 240);

    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 4;
    ctx.strokeRect(18, 18, 988, 220);

    // Subtitle top
    ctx.font = 'bold 30px Plus Jakarta Sans, sans-serif';
    ctx.fillStyle = '#fde68a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('SEKOLAH RAMAH ANAK & ADIWIYATA MANDIRI', 512, 54);

    // Main School Name
    ctx.font = '900 64px Outfit, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.shadowColor = 'rgba(0,0,0,0.6)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    ctx.fillText('🏫 SMK / SMA NEGERI 1 ADIWIYATA 🌿', 512, 126);
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    // Subtitle bottom
    ctx.font = 'bold 26px Plus Jakarta Sans, sans-serif';
    ctx.fillStyle = '#a7f3d0';
    ctx.fillText('BERSIH • HIJAU • BERPRESTASI • BERBUDAYA LINGKUNGAN', 512, 196);

    const tex = new THREE.CanvasTexture(canvas);
    this.cache.set('schoolGateArchBanner', tex);
    return tex;
  }

  // 21. Adiwiyata Motto Mural Sign for Wall
  public static getSchoolMottoSign(): THREE.CanvasTexture {
    if (this.cache.has('schoolMottoSign')) return this.cache.get('schoolMottoSign')!;

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    // Clean white and emerald backdrop
    ctx.fillStyle = '#ecfdf5';
    ctx.fillRect(0, 0, 1024, 256);

    ctx.strokeStyle = '#059669';
    ctx.lineWidth = 8;
    ctx.strokeRect(8, 8, 1008, 240);

    // Inner emerald banner bar
    ctx.fillStyle = '#059669';
    ctx.fillRect(20, 20, 984, 60);

    ctx.font = 'bold 34px Outfit, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🌱 GERAKAN ADIWIYATA SEKOLAH BERSIH 🌱', 512, 50);

    ctx.font = 'bold 44px Outfit, sans-serif';
    ctx.fillStyle = '#065f46';
    ctx.fillText('"BUANGLAH SAMPAH PADA TEMPATNYA"', 512, 128);

    ctx.font = '600 28px Plus Jakarta Sans, sans-serif';
    ctx.fillStyle = '#047857';
    ctx.fillText('Pilah Sampah: Organik 🟢 | Kertas 🔵 | Plastik 🟡 | Anorganik ⚫', 512, 190);

    const tex = new THREE.CanvasTexture(canvas);
    this.cache.set('schoolMottoSign', tex);
    return tex;
  }

  // 22. Toga Herbal Garden Sign
  public static getTogaSign(): THREE.CanvasTexture {
    if (this.cache.has('togaSign')) return this.cache.get('togaSign')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    // Warm wooden plank style
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, 0, 512, 256);

    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 6;
    ctx.strokeRect(8, 8, 496, 240);

    ctx.font = 'bold 36px Outfit, sans-serif';
    ctx.fillStyle = '#fef08a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🌿 TAMAN TOGA 🌿', 256, 68);

    ctx.font = 'bold 24px Plus Jakarta Sans, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('TANAMAN OBAT KELUARGA', 256, 122);

    ctx.font = '20px Plus Jakarta Sans, sans-serif';
    ctx.fillStyle = '#fde68a';
    ctx.fillText('Kunyit • Jahe • Lidah Buaya • Serai', 256, 178);

    const tex = new THREE.CanvasTexture(canvas);
    this.cache.set('togaSign', tex);
    return tex;
  }

  // 23. Green Literacy Gazebo Sign
  public static getGazeboSign(): THREE.CanvasTexture {
    if (this.cache.has('gazeboSign')) return this.cache.get('gazeboSign')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#065f46';
    ctx.fillRect(0, 0, 512, 128);

    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 5;
    ctx.strokeRect(6, 6, 500, 116);

    ctx.font = 'bold 32px Outfit, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('📖 GAZEBO LITERASI HIJAU 🌿', 256, 64);

    const tex = new THREE.CanvasTexture(canvas);
    this.cache.set('gazeboSign', tex);
    return tex;
  }

  // 24. Security Guardhouse Sign
  public static getSecurityPostSign(): THREE.CanvasTexture {
    if (this.cache.has('securityPostSign')) return this.cache.get('securityPostSign')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(0, 0, 512, 128);

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 5;
    ctx.strokeRect(6, 6, 500, 116);

    ctx.font = 'bold 32px Outfit, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🛡️ POS SATPAM SEKOLAH', 256, 64);

    const tex = new THREE.CanvasTexture(canvas);
    this.cache.set('securityPostSign', tex);
    return tex;
  }

  // 25. Cafe Striped Awning Texture
  public static getCafeAwning(): THREE.CanvasTexture {
    if (this.cache.has('cafeAwning')) return this.cache.get('cafeAwning')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    const numStripes = 8;
    const stripeWidth = canvas.width / numStripes;
    for (let i = 0; i < numStripes; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#b91c1c' : '#fef3c7'; // crimson & cream
      ctx.fillRect(i * stripeWidth, 0, stripeWidth, canvas.height);
    }

    // Scalloped bottom edge shadow
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ctx.fillRect(0, canvas.height - 20, canvas.width, 20);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    this.cache.set('cafeAwning', tex);
    return tex;
  }

  // 26. Cafe Signboard
  public static getCafeSign(): THREE.CanvasTexture {
    if (this.cache.has('cafeSign')) return this.cache.get('cafeSign')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#3f1d0b';
    ctx.fillRect(0, 0, 512, 128);

    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 500, 116);

    ctx.font = 'bold 36px Outfit, sans-serif';
    ctx.fillStyle = '#fef3c7';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('☕ KOPI SENJA & ROTI BAKAR', 256, 64);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.cache.set('cafeSign', tex);
    return tex;
  }

  // 27. Minimarket 24 Hours Storefront Sign
  public static getMinimarketSign(): THREE.CanvasTexture {
    if (this.cache.has('minimarketSign')) return this.cache.get('minimarketSign')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;

    // Blue, red, yellow stripes
    ctx.fillStyle = '#1d4ed8';
    ctx.fillRect(0, 0, 512, 128);

    ctx.fillStyle = '#dc2626';
    ctx.fillRect(0, 96, 512, 32);

    ctx.fillStyle = '#facc15';
    ctx.fillRect(0, 0, 512, 16);

    ctx.font = '900 42px Outfit, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🏪 MART 24 JAM', 256, 56);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.cache.set('minimarketSign', tex);
    return tex;
  }

  // 28. Environmental City Billboard
  public static getCityBillboard(): THREE.CanvasTexture {
    if (this.cache.has('cityBillboard')) return this.cache.get('cityBillboard')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    const grad = ctx.createLinearGradient(0, 0, 512, 256);
    grad.addColorStop(0, '#0284c7');
    grad.addColorStop(1, '#059669');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, 500, 244);

    ctx.font = 'bold 36px Outfit, sans-serif';
    ctx.fillStyle = '#fef08a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('🌳 KOTA HIJAU, KITA SEHAT', 256, 75);

    ctx.font = '24px Plus Jakarta Sans, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('Jaga Kebersihan Taman & Buang Sampah', 256, 135);
    ctx.fillText('Pada Tempatnya Demi Generasi Mendatang!', 256, 175);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.cache.set('cityBillboard', tex);
    return tex;
  }

  // 29. High Contrast Pedestrian Crosswalk (Zebra Crossing)
  public static getZebraCrossing(): THREE.CanvasTexture {
    if (this.cache.has('zebraCrossing')) return this.cache.get('zebraCrossing')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#272a30'; // asphalt dark
    ctx.fillRect(0, 0, 512, 512);

    ctx.fillStyle = '#f8fafc'; // crisp white stripes
    const barWidth = 44;
    const gap = 38;
    for (let x = 16; x < 512 - barWidth; x += barWidth + gap) {
      ctx.fillRect(x, 16, barWidth, 480);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.cache.set('zebraCrossing', tex);
    return tex;
  }

  // 30. Painted Directional Road Arrow
  public static getRoadArrow(): THREE.CanvasTexture {
    if (this.cache.has('roadArrow')) return this.cache.get('roadArrow')!;

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    ctx.clearRect(0, 0, 256, 512);

    ctx.fillStyle = 'rgba(248, 250, 252, 0.9)';

    // Stem
    ctx.fillRect(108, 180, 40, 280);

    // Arrowhead
    ctx.beginPath();
    ctx.moveTo(128, 40);
    ctx.lineTo(210, 190);
    ctx.lineTo(160, 190);
    ctx.lineTo(160, 200);
    ctx.lineTo(96, 200);
    ctx.lineTo(96, 190);
    ctx.lineTo(46, 190);
    ctx.closePath();
    ctx.fill();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.cache.set('roadArrow', tex);
    return tex;
  }

  // 31. Realistic Dried Botanical Fallen Leaf Texture with Veins & Autumn Tones
  public static getDryLeafTexture(): THREE.CanvasTexture {
    if (this.cache.has('dryLeaf')) return this.cache.get('dryLeaf')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    ctx.clearRect(0, 0, 512, 512);

    // Draw botanical leaf silhouette
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(256, 485); // petiole / stem base
    // Left contour curving out to broad belly, tapering to sharp apex tip
    ctx.bezierCurveTo(75, 400, 50, 210, 256, 25);
    // Right contour mirroring symmetrically
    ctx.bezierCurveTo(462, 210, 437, 400, 256, 485);
    ctx.closePath();

    // Natural multi-stop warm autumn gradient fill
    const grad = ctx.createRadialGradient(256, 260, 30, 256, 260, 245);
    grad.addColorStop(0, '#f59e0b');   // warm golden amber core
    grad.addColorStop(0.35, '#d97706'); // toasted caramel
    grad.addColorStop(0.65, '#b45309'); // rich autumn bronze
    grad.addColorStop(0.85, '#9a3412'); // deep russet
    grad.addColorStop(1.0, '#78350f');  // crispy dark brown rim
    ctx.fillStyle = grad;
    ctx.fill();

    // Clip to leaf contour for surface veins and organic textures
    ctx.clip();

    // Organic dried speckles and mottling
    for (let i = 0; i < 90; i++) {
      const rx = 100 + Math.random() * 312;
      const ry = 60 + Math.random() * 410;
      const rad = 1.5 + Math.random() * 5;
      ctx.fillStyle = Math.random() > 0.45 ? 'rgba(69, 26, 3, 0.28)' : 'rgba(254, 240, 138, 0.22)';
      ctx.beginPath();
      ctx.arc(rx, ry, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Prominent Primary Central Midrib Vein (tulang daun utama)
    ctx.beginPath();
    ctx.moveTo(256, 490);
    ctx.quadraticCurveTo(253, 260, 256, 25);
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#451a03'; // deep under-shadow
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(256, 490);
    ctx.quadraticCurveTo(253, 260, 256, 25);
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#fef08a'; // highlighted vein ridge
    ctx.stroke();

    // Symmetrical Lateral Secondary Veins (tulang cabang daun melengkung)
    const veinPairs = 10;
    for (let v = 1; v <= veinPairs; v++) {
      const yNorm = v / (veinPairs + 1);
      const startY = 460 - yNorm * 415;
      const span = Math.sin(yNorm * Math.PI) * 148;

      // Left branch
      ctx.beginPath();
      ctx.moveTo(256, startY);
      ctx.quadraticCurveTo(256 - span * 0.48, startY - 26, 256 - span, startY - 48);
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = '#fef08a';
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(256, startY + 1.2);
      ctx.quadraticCurveTo(256 - span * 0.48, startY - 24.8, 256 - span, startY - 46.8);
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = 'rgba(69, 26, 3, 0.45)';
      ctx.stroke();

      // Right branch
      ctx.beginPath();
      ctx.moveTo(256, startY);
      ctx.quadraticCurveTo(256 + span * 0.48, startY - 26, 256 + span, startY - 48);
      ctx.lineWidth = 2.4;
      ctx.strokeStyle = '#fef08a';
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(256, startY + 1.2);
      ctx.quadraticCurveTo(256 + span * 0.48, startY - 24.8, 256 + span, startY - 46.8);
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = 'rgba(69, 26, 3, 0.45)';
      ctx.stroke();
    }

    // Crispy aged dry perimeter stroke
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(69, 26, 3, 0.65)';
    ctx.stroke();

    ctx.restore();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.cache.set('dryLeaf', tex);
    return tex;
  }

  // 17. High-Fidelity Javanese Blackboard (Papan Tulis Aksara Jawa)
  public static getAksaraBlackboard(): THREE.CanvasTexture {
    if (this.cache.has('aksaraBlackboard')) return this.cache.get('aksaraBlackboard')!;

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Slate dark green base
    ctx.fillStyle = '#172e22';
    ctx.fillRect(0, 0, 1024, 512);

    // Chalk dust & subtle texture
    for (let i = 0; i < 4000; i++) {
      const rx = Math.random() * 1024;
      const ry = Math.random() * 512;
      const alpha = Math.random() * 0.08;
      ctx.fillStyle = `rgba(240, 253, 244, ${alpha})`;
      ctx.fillRect(rx, ry, Math.random() * 3 + 1, Math.random() * 3 + 1);
    }

    // Wooden border outline
    ctx.strokeStyle = '#bbf7d0';
    ctx.lineWidth = 4;
    ctx.strokeRect(12, 12, 1000, 488);

    // Header Title in warm yellow chalk
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde047';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText('PASINAON BASA JAWA SMK/SMA: AKSARA JAWA, MURDA, SWARA & TEMBANG', 512, 54);

    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(80, 68);
    ctx.lineTo(944, 68);
    ctx.stroke();

    // Carakan Row 1
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px serif';
    ctx.fillText('ꦲ   ꦤ   ꦕ   ꦫ   ꦏ     —     ꦢ   ꦠ   ꦱ   ꦮ   ꦭ', 512, 126);

    ctx.fillStyle = '#86efac';
    ctx.font = '15px monospace';
    ctx.fillText('ha   na   ca   ra   ka           da   ta   sa   wa   la', 512, 154);

    // Carakan Row 2
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 34px serif';
    ctx.fillText('ꦥ   ꦝ   ꦗ   ꦪ   ꦚ     —     ꦩ   ꦒ   ꦧ   ꦛ   ꦔ', 512, 210);

    ctx.fillStyle = '#86efac';
    ctx.font = '15px monospace';
    ctx.fillText('pa   dha   ja   ya   nya         ma   ga   ba   tha   nga', 512, 238);

    // Sandhangan & Materi SMA/SMK Reference Box
    ctx.fillStyle = 'rgba(6, 78, 59, 0.45)';
    ctx.fillRect(50, 265, 924, 155);
    ctx.strokeStyle = 'rgba(74, 222, 128, 0.4)';
    ctx.strokeRect(50, 265, 924, 155);

    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText('KOMPETENSI DASAR SMA/SMK: AKSARA MURDA, SWARA, REKAN & MANDASWARA', 512, 292);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '14.5px sans-serif';
    ctx.fillText('• Aksara Murda (ꦟ, ꦑ, ꦡ, ꦯ, ꦦ, ꦚ, ꦓ, ꦨ)   • Aksara Swara: A, I, U, E, O (ꦄ, ꦆ, ꦈ, ꦌ, ꦎ)', 512, 322);
    ctx.fillText('• Aksara Rekan: ꦗ꦳ (Za), ꦏ꦳ (Kha), ꦥ꦳ (Fa/Va)   • Mandaswara: Cakra (ꦿ), Keret (ꦽ), Pengkal (ꦾ)', 512, 352);
    ctx.fillText('• Sandhangan Swara: Wulu (ꦶ), Suku (ꦸ), Taling (ꦺ), Pepet (ꦼ)   • Panyigeg: Layar (ꦂ), Cecak (ꦁ), Wignyan (ꦃ)', 512, 382);
    ctx.fillText('• Sastra Macapat: Paugeran Guru Gatra, Wilangan & Lagu (Pocung 12u, 6a, 8i, 12a | Pangkur 7 gatra)', 512, 408);

    // Action prompt at bottom
    ctx.fillStyle = '#4ade80';
    ctx.font = 'bold 22px sans-serif';
    ctx.fillText('>>> PENCET [E] KANGGO NJANGKEPI AKSARA JAWA (SMA/SMK) <<<', 512, 470);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.cache.set('aksaraBlackboard', tex);
    return tex;
  }

  // 18. Javanese Batik Tikar Carpet
  public static getBatikTikar(): THREE.CanvasTexture {
    if (this.cache.has('batikTikar')) return this.cache.get('batikTikar')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Warm deep brown base
    ctx.fillStyle = '#451a03';
    ctx.fillRect(0, 0, 512, 512);

    // Parang / Kawung style geometric motif
    const tileSize = 64;
    for (let x = 0; x < 512; x += tileSize) {
      for (let y = 0; y < 512; y += tileSize) {
        ctx.fillStyle = (x / tileSize + y / tileSize) % 2 === 0 ? '#78350f' : '#92400e';
        ctx.fillRect(x, y, tileSize, tileSize);

        // Circular petal motif
        ctx.fillStyle = '#fde68a';
        ctx.beginPath();
        ctx.arc(x + tileSize / 2, y + tileSize / 2, 14, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#b45309';
        ctx.beginPath();
        ctx.arc(x + tileSize / 2, y + tileSize / 2, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    this.cache.set('batikTikar', tex);
    return tex;
  }

  // 19. Indonesian Family Portrait Photo
  public static getFamilyPhotoTexture(): THREE.CanvasTexture {
    if (this.cache.has('familyPhoto')) return this.cache.get('familyPhoto')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 384;
    const ctx = canvas.getContext('2d')!;

    // Warm vintage studio backdrop gradient
    const bg = ctx.createLinearGradient(0, 0, 512, 384);
    bg.addColorStop(0, '#fef3c7');
    bg.addColorStop(0.5, '#fde68a');
    bg.addColorStop(1, '#d97706');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 512, 384);

    // Vignette shadow
    const rad = ctx.createRadialGradient(256, 192, 100, 256, 192, 280);
    rad.addColorStop(0, 'rgba(0,0,0,0)');
    rad.addColorStop(1, 'rgba(69,26,3,0.35)');
    ctx.fillStyle = rad;
    ctx.fillRect(0, 0, 512, 384);

    // White photo mount matting / border
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, 498, 370);

    // Stylized figures: Bapak (left), Ibu (right), Anak-anak (center front)
    // Bapak (Dark suit / batik & peci)
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.arc(170, 140, 36, 0, Math.PI * 2); // head
    ctx.fill();
    ctx.fillRect(145, 96, 50, 24); // peci
    ctx.fillRect(115, 175, 110, 160); // body

    // Ibu (Sanggul & elegant kebaya)
    ctx.fillStyle = '#be123c';
    ctx.fillRect(285, 175, 110, 160); // body
    ctx.fillStyle = '#18181b';
    ctx.beginPath();
    ctx.arc(340, 145, 34, 0, Math.PI * 2); // head
    ctx.fill();
    ctx.beginPath();
    ctx.arc(368, 140, 18, 0, Math.PI * 2); // sanggul bun
    ctx.fill();

    // Children in center foreground
    ctx.fillStyle = '#0284c7';
    ctx.beginPath();
    ctx.arc(256, 210, 26, 0, Math.PI * 2); // child 1 head
    ctx.fill();
    ctx.fillRect(225, 235, 62, 110);

    // Warm title banner at bottom
    ctx.fillStyle = '#451a03';
    ctx.font = 'bold 20px serif';
    ctx.textAlign = 'center';
    ctx.fillText('Kulawarga Bahagia', 256, 360);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.cache.set('familyPhoto', tex);
    return tex;
  }

  // 20. Mooi Indie Landscape Painting (Gunung Merapi & Sawah Padi)
  public static getLandscapePaintingTexture(): THREE.CanvasTexture {
    if (this.cache.has('landscapePainting')) return this.cache.get('landscapePainting')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 340;
    const ctx = canvas.getContext('2d')!;

    // Sky & sunrise gradient
    const sky = ctx.createLinearGradient(0, 0, 0, 200);
    sky.addColorStop(0, '#38bdf8');
    sky.addColorStop(0.6, '#bae6fd');
    sky.addColorStop(1, '#fef08a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 512, 200);

    // Distant mountain (Gunung Merapi cone)
    ctx.fillStyle = '#475569';
    ctx.beginPath();
    ctx.moveTo(120, 200);
    ctx.lineTo(260, 55);
    ctx.lineTo(400, 200);
    ctx.fill();

    // Mountain shading & mist
    ctx.fillStyle = '#64748b';
    ctx.beginPath();
    ctx.moveTo(260, 55);
    ctx.lineTo(400, 200);
    ctx.lineTo(260, 200);
    ctx.fill();

    // Terraced rice fields (Sawah Hijau Kuning)
    const fieldGrad = ctx.createLinearGradient(0, 180, 0, 340);
    fieldGrad.addColorStop(0, '#65a30d');
    fieldGrad.addColorStop(0.5, '#84cc16');
    fieldGrad.addColorStop(1, '#15803d');
    ctx.fillStyle = fieldGrad;
    ctx.fillRect(0, 180, 512, 160);

    // Rice terrace contour lines
    ctx.strokeStyle = '#4d7c0f';
    ctx.lineWidth = 3;
    for (let y = 205; y <= 330; y += 25) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(170, y - 15, 340, y + 15, 512, y);
      ctx.stroke();
    }

    // Coconut palm silhouettes on right
    ctx.strokeStyle = '#3f6212';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(460, 310);
    ctx.quadraticCurveTo(440, 220, 450, 140);
    ctx.stroke();
    // Palm fronds
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI) / 3;
      ctx.beginPath();
      ctx.moveTo(450, 140);
      ctx.quadraticCurveTo(450 + Math.cos(angle) * 35, 140 + Math.sin(angle) * 25, 450 + Math.cos(angle) * 50, 155 + Math.sin(angle) * 35);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.cache.set('landscapePainting', tex);
    return tex;
  }

  // 21. Vintage Pendulum Wooden Wall Clock
  public static getWallClockTexture(): THREE.CanvasTexture {
    if (this.cache.has('wallClock')) return this.cache.get('wallClock')!;

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    // Clock face dial (off-white parchment)
    ctx.fillStyle = '#fef3c7';
    ctx.beginPath();
    ctx.arc(128, 128, 118, 0, Math.PI * 2);
    ctx.fill();

    // Outer golden & wooden bezel rim
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 12;
    ctx.stroke();
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Roman Numerals
    ctx.fillStyle = '#1c1917';
    ctx.font = 'bold 22px serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const numerals = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
    for (let i = 0; i < 12; i++) {
      const angle = (i * Math.PI) / 6 - Math.PI / 2;
      const x = 128 + Math.cos(angle) * 88;
      const y = 128 + Math.sin(angle) * 88;
      ctx.fillText(numerals[i], x, y);
    }

    // Minute tick marks
    ctx.strokeStyle = '#44403c';
    ctx.lineWidth = 2;
    for (let m = 0; m < 60; m++) {
      const angle = (m * Math.PI) / 30;
      const r1 = m % 5 === 0 ? 98 : 104;
      ctx.beginPath();
      ctx.moveTo(128 + Math.cos(angle) * r1, 128 + Math.sin(angle) * r1);
      ctx.lineTo(128 + Math.cos(angle) * 110, 128 + Math.sin(angle) * 110);
      ctx.stroke();
    }

    // Hands (Pointing to 14:15 - pleasant afternoon coffee time)
    ctx.strokeStyle = '#09090b';
    ctx.lineCap = 'round';
    // Hour hand
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(128, 128);
    ctx.lineTo(170, 140);
    ctx.stroke();
    // Minute hand
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(128, 128);
    ctx.lineTo(195, 128);
    ctx.stroke();

    // Center pivot
    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.arc(128, 128, 7, 0, Math.PI * 2);
    ctx.fill();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.cache.set('wallClock', tex);
    return tex;
  }

  // 22. Indonesian Wall Calendar
  public static getCalendarTexture(): THREE.CanvasTexture {
    if (this.cache.has('wallCalendar')) return this.cache.get('wallCalendar')!;

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 360;
    const ctx = canvas.getContext('2d')!;

    // White paper base
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 256, 360);

    // Top hanging eyelet & red header band
    ctx.fillStyle = '#b91c1c';
    ctx.fillRect(0, 0, 256, 44);
    ctx.fillStyle = '#fef08a';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('KALENDER 2026', 128, 30);

    // Scenic photo placeholder in upper half
    const sc = ctx.createLinearGradient(0, 44, 0, 180);
    sc.addColorStop(0, '#0284c7');
    sc.addColorStop(1, '#16a34a');
    ctx.fillStyle = sc;
    ctx.fillRect(12, 50, 232, 125);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('PESONA INDONESIA', 128, 115);

    // Month title (e.g. OKTOBER)
    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('OKTOBER', 128, 202);

    // Days grid
    const cols = 7;
    const colW = 224 / cols;
    const startX = 16;
    const dayNames = ['M', 'S', 'S', 'R', 'K', 'J', 'S'];
    ctx.font = 'bold 11px sans-serif';
    for (let c = 0; c < 7; c++) {
      ctx.fillStyle = c === 0 ? '#dc2626' : '#475569';
      ctx.fillText(dayNames[c], startX + c * colW + colW / 2, 222);
    }

    // Date numbers grid
    ctx.font = '10px monospace';
    let date = 1;
    for (let row = 0; row < 5; row++) {
      for (let c = 0; c < 7; c++) {
        if (date <= 31) {
          ctx.fillStyle = c === 0 ? '#dc2626' : '#1e293b';
          ctx.fillText(date.toString().padStart(2, ' '), startX + c * colW + colW / 2, 246 + row * 20);
          date++;
        }
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.cache.set('wallCalendar', tex);
    return tex;
  }

  // 23. Javanese Wayang Gunungan Shadow Puppet Wall Art
  public static getWayangGununganTexture(): THREE.CanvasTexture {
    if (this.cache.has('wayangGunungan')) return this.cache.get('wayangGunungan')!;

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 384;
    const ctx = canvas.getContext('2d')!;

    // Rich dark mahogany wood panel
    ctx.fillStyle = '#261208';
    ctx.fillRect(0, 0, 256, 384);

    // Ornate gold border
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, 236, 364);
    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 2;
    ctx.strokeRect(16, 16, 224, 352);

    // Wayang Gunungan leaf shape in gold
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.moveTo(128, 45); // top apex
    ctx.bezierCurveTo(185, 95, 215, 210, 195, 295);
    ctx.lineTo(61, 295);
    ctx.bezierCurveTo(41, 210, 71, 95, 128, 45);
    ctx.fill();

    // Inner sacred tree (Pohon Hayat) & gateway carving in dark mahogany
    ctx.fillStyle = '#1e0c04';
    ctx.fillRect(108, 220, 40, 75); // gate opening
    // Sacred tree trunk & branches
    ctx.beginPath();
    ctx.moveTo(128, 220);
    ctx.lineTo(128, 90);
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#1e0c04';
    ctx.stroke();

    // Sacred Gunungan filigree lines
    ctx.lineWidth = 2;
    for (let r = 80; r < 240; r += 24) {
      ctx.beginPath();
      ctx.arc(128, r, 20, 0, Math.PI);
      ctx.stroke();
    }

    // Golden title plaque at bottom
    ctx.fillStyle = '#fde68a';
    ctx.font = 'bold 13px serif';
    ctx.textAlign = 'center';
    ctx.fillText('GUNUNGAN JAWA', 128, 335);
    ctx.font = '10px serif';
    ctx.fillText('Memayu Hayuning Bawana', 128, 352);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.cache.set('wayangGunungan', tex);
    return tex;
  }

  // 24. Joglo Coffered Wood Roof & Ceiling Planks
  public static getCeilingWoodTiles(): THREE.CanvasTexture {
    if (this.cache.has('ceilingWoodTiles')) return this.cache.get('ceilingWoodTiles')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Warm cream background
    ctx.fillStyle = '#fffbeb';
    ctx.fillRect(0, 0, 512, 512);

    // Teak timber coffer grid
    const size = 128;
    for (let x = 0; x < 512; x += size) {
      for (let y = 0; y < 512; y += size) {
        // Wooden frame
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 10;
        ctx.strokeRect(x + 5, y + 5, size - 10, size - 10);

        // Inner warm wood panel
        ctx.fillStyle = '#fef3c7';
        ctx.fillRect(x + 10, y + 10, size - 20, size - 20);

        // Fine woodgrain lines
        ctx.strokeStyle = 'rgba(180, 83, 9, 0.2)';
        ctx.lineWidth = 1.5;
        for (let l = y + 18; l < y + size - 15; l += 14) {
          ctx.beginPath();
          ctx.moveTo(x + 12, l);
          ctx.lineTo(x + size - 12, l);
          ctx.stroke();
        }

        // Center rosette accent
        ctx.fillStyle = '#b45309';
        ctx.beginPath();
        ctx.arc(x + size / 2, y + size / 2, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    this.cache.set('ceilingWoodTiles', tex);
    return tex;
  }

  // 32. Pasar Tradisional Sign Texture
  public static getPasarSignTexture(): THREE.CanvasTexture {
    if (this.cache.has('pasarSign')) return this.cache.get('pasarSign')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#b45309';
    ctx.fillRect(0, 0, 512, 128);

    ctx.strokeStyle = '#fde047';
    ctx.lineWidth = 6;
    ctx.strokeRect(6, 6, 500, 116);

    ctx.fillStyle = '#fef3c7';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PASAR TRADISIONAL RAKYAT', 256, 50);

    ctx.font = '18px sans-serif';
    ctx.fillStyle = '#fde047';
    ctx.fillText('Pusat Belanja Sembako Murah & Segar', 256, 92);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.cache.set('pasarSign', tex);
    return tex;
  }

  // 33. Pasar Floor Texture (Authentic Indonesian Market Ceramic / Terrazzo Tiles)
  public static getPasarFloorTexture(): THREE.CanvasTexture {
    if (this.cache.has('pasarFloor')) return this.cache.get('pasarFloor')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Base light gray concrete/terrazzo ceramic tile color
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(0, 0, 512, 512);

    // Subtle terrazzo speckles
    for (let i = 0; i < 1200; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const radius = Math.random() * 2 + 0.8;
      ctx.fillStyle = Math.random() > 0.5 ? '#94a3b8' : '#e2e8f0';
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Tile Grid Lines (Nat Keramik)
    const tileSize = 64;
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 3;
    for (let x = 0; x <= 512; x += tileSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();
    }
    for (let y = 0; y <= 512; y += tileSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(512, y);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(8, 8);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.cache.set('pasarFloor', tex);
    return tex;
  }

  // 34. Gula Pasir Plastikan Texture (1 Kg Transparent Sugar Pouch with Official Brand Label)
  public static getGulaPasirBagTexture(): THREE.CanvasTexture {
    if (this.cache.has('gulaPasirBag')) return this.cache.get('gulaPasirBag')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // 1. Base crystalline white sugar granules
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, 512, 512);

    // Sugar granule speckles for realistic crystalline sugar look
    for (let i = 0; i < 3000; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const r = Math.random() * 1.6 + 0.4;
      ctx.fillStyle = Math.random() > 0.4 ? '#ffffff' : (Math.random() > 0.5 ? '#f1f5f9' : '#e2e8f0');
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 2. Plastic bag seams (top and bottom heat crimped seals)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.fillRect(0, 0, 512, 32);
    ctx.fillRect(0, 480, 512, 32);
    ctx.strokeStyle = 'rgba(203, 213, 225, 0.85)';
    ctx.lineWidth = 2.5;
    for (let x = 6; x < 512; x += 14) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 32);
      ctx.moveTo(x, 480);
      ctx.lineTo(x, 512);
      ctx.stroke();
    }

    // 3. Central Brand Label (Authentic Indonesian Commercial Sugar Pouch Design)
    const lx = 48;
    const ly = 120;
    const lw = 416;
    const lh = 270;

    // Label card background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(lx, ly, lw, lh);
    ctx.strokeStyle = '#dc2626'; // Vivid red border
    ctx.lineWidth = 6;
    ctx.strokeRect(lx + 3, ly + 3, lw - 6, lh - 6);

    // Top banner header (Red Ribbon)
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(lx + 6, ly + 6, lw - 12, 68);

    // Header text: GULA PASIR
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 40px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GULA PASIR', 256, ly + 40);

    // Sub-header badge: 100% TEBU MURNI
    ctx.fillStyle = '#16a34a'; // Green organic badge
    ctx.fillRect(lx + 60, ly + 88, lw - 120, 36);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('★ 100% TEBU PILIHAN ★', 256, ly + 106);

    // Sugarcane graphic in center
    ctx.strokeStyle = '#15803d';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(256, ly + 138);
    ctx.lineTo(256, ly + 195);
    ctx.stroke();

    // Green leaves
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.ellipse(238, ly + 155, 22, 8, -Math.PI / 4, 0, Math.PI * 2);
    ctx.ellipse(274, ly + 170, 22, 8, Math.PI / 4, 0, Math.PI * 2);
    ctx.fill();

    // 1 KG text
    ctx.fillStyle = '#0f172a';
    ctx.font = '900 38px sans-serif';
    ctx.fillText('1 KG', 256, ly + 225);

    ctx.font = 'bold 13px sans-serif';
    ctx.fillStyle = '#64748b';
    ctx.fillText('BERAT BERSIH / NETTO', 256, ly + 252);

    // 4. Subtle glossy plastic sheen reflection diagonal across bag
    const grad = ctx.createLinearGradient(0, 0, 512, 512);
    grad.addColorStop(0, 'rgba(255, 255, 255, 0.4)');
    grad.addColorStop(0.35, 'rgba(255, 255, 255, 0.15)');
    grad.addColorStop(0.5, 'rgba(255, 255, 255, 0.55)');
    grad.addColorStop(0.65, 'rgba(255, 255, 255, 0.1)');
    grad.addColorStop(1, 'rgba(255, 255, 255, 0.3)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 512);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.cache.set('gulaPasirBag', tex);
    return tex;
  }

  // 35. Atap Seng Bergelombang Pasar Tradisional (Corrugated Galvanized Zinc Roof)
  public static getAtapSengTexture(): THREE.CanvasTexture {
    if (this.cache.has('atapSeng')) return this.cache.get('atapSeng')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Base zinc/galvanized sheet metal color
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(0, 0, 512, 512);

    // Corrugated wave ridges (vertical stripes of light highlight and deep shadow)
    const waveWidth = 16;
    for (let x = 0; x < 512; x += waveWidth) {
      const grad = ctx.createLinearGradient(x, 0, x + waveWidth, 0);
      grad.addColorStop(0, '#475569');
      grad.addColorStop(0.25, '#64748b');
      grad.addColorStop(0.5, '#cbd5e1'); // Ridge crest highlight
      grad.addColorStop(0.75, '#94a3b8');
      grad.addColorStop(1, '#334155'); // Trough shadow

      ctx.fillStyle = grad;
      ctx.fillRect(x, 0, waveWidth, 512);
    }

    // Weathering, subtle rust spots, and zinc spangle patina
    for (let i = 0; i < 400; i++) {
      const rx = Math.random() * 512;
      const ry = Math.random() * 512;
      const size = Math.random() * 4 + 1;
      ctx.fillStyle = Math.random() > 0.7 ? 'rgba(180, 83, 9, 0.35)' : 'rgba(51, 65, 85, 0.4)';
      ctx.fillRect(rx, ry, size, size * 2);
    }

    // Horizontal sheet overlapping seams
    for (let y = 128; y < 512; y += 128) {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.6)';
      ctx.fillRect(0, y, 512, 3);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.fillRect(0, y + 3, 512, 1);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.cache.set('atapSeng', tex);
    return tex;
  }

  // 36. Terpal Plastik Biru Pasar Tradisional (Blue Woven Tarpaulin)
  public static getTerpalBiruTexture(): THREE.CanvasTexture {
    if (this.cache.has('terpalBiru')) return this.cache.get('terpalBiru')!;

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    // Rich Indonesian market tarpaulin blue
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(0, 0, 256, 256);

    // Crosshatch plastic weave lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 256; i += 6) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(256, i);
      ctx.stroke();
    }

    // Darker weave shadow
    ctx.strokeStyle = 'rgba(3, 105, 161, 0.4)';
    for (let i = 3; i < 256; i += 6) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(256, i);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.cache.set('terpalBiru', tex);
    return tex;
  }

  // 37. Terpal Oranye / Kuning Pasar Tradisional (Orange Woven Tarpaulin)
  public static getTerpalOranyeTexture(): THREE.CanvasTexture {
    if (this.cache.has('terpalOranye')) return this.cache.get('terpalOranye')!;

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#ea580c';
    ctx.fillRect(0, 0, 256, 256);

    // Crosshatch plastic weave lines
    ctx.strokeStyle = 'rgba(254, 215, 170, 0.25)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 256; i += 6) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 256);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, i);
      ctx.lineTo(256, i);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.cache.set('terpalOranye', tex);
    return tex;
  }

  // 38. Aspal Jalan Sekitar Pasar (Asphalt / Paved Alley)
  public static getAspalPasarTexture(): THREE.CanvasTexture {
    if (this.cache.has('aspalPasar')) return this.cache.get('aspalPasar')!;

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#334155';
    ctx.fillRect(0, 0, 256, 256);

    // Fine gravel speckles
    for (let i = 0; i < 800; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      ctx.fillStyle = Math.random() > 0.5 ? '#475569' : '#1e293b';
      ctx.fillRect(x, y, 2, 2);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(8, 8);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.cache.set('aspalPasar', tex);
    return tex;
  }

  // 39. Peta Indonesia (Indonesian Archipelago Wall Map)
  public static getPetaIndonesiaTexture(): THREE.CanvasTexture {
    if (this.cache.has('petaIndonesia')) return this.cache.get('petaIndonesia')!;

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Ocean blue background
    const oceanGrad = ctx.createLinearGradient(0, 0, 0, 512);
    oceanGrad.addColorStop(0, '#38bdf8');
    oceanGrad.addColorStop(1, '#0284c7');
    ctx.fillStyle = oceanGrad;
    ctx.fillRect(0, 0, 1024, 512);

    // Decorative map grid lines (lat/long)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 1;
    for (let x = 64; x < 1024; x += 96) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, 512);
      ctx.stroke();
    }
    for (let y = 64; y < 512; y += 96) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(1024, y);
      ctx.stroke();
    }

    // Outer border with gold/teak frame
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 16;
    ctx.strokeRect(8, 8, 1008, 496);

    // Header Banner
    ctx.fillStyle = '#dc2626'; // Merah Putih banner
    ctx.fillRect(200, 20, 624, 46);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(204, 24, 616, 38);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PETA NEGARA KESATUAN REPUBLIK INDONESIA', 512, 43);

    // Subtitle motto
    ctx.font = 'bold 13px sans-serif';
    ctx.fillStyle = '#fef08a';
    ctx.fillText('DARI SABANG SAMPAI MERAUKE BERJAJAR PULAU-PULAU', 512, 80);

    // Draw Major Islands (Stylized cartoon Indonesian Geography)
    const islandColor = '#22c55e';
    const islandBorder = '#15803d';
    ctx.fillStyle = islandColor;
    ctx.strokeStyle = islandBorder;
    ctx.lineWidth = 3;

    // 1. Sumatra (Slanted diagonal island on west)
    ctx.beginPath();
    ctx.moveTo(80, 150);
    ctx.lineTo(110, 140);
    ctx.lineTo(170, 220);
    ctx.lineTo(240, 310);
    ctx.lineTo(270, 370);
    ctx.lineTo(235, 380);
    ctx.lineTo(190, 330);
    ctx.lineTo(140, 260);
    ctx.lineTo(85, 175);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 2. Jawa & Madura (Horizontal island south)
    ctx.beginPath();
    ctx.moveTo(270, 410);
    ctx.lineTo(350, 410);
    ctx.lineTo(440, 400);
    ctx.lineTo(490, 410);
    ctx.lineTo(510, 420);
    ctx.lineTo(450, 430);
    ctx.lineTo(340, 435);
    ctx.lineTo(270, 425);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Madura
    ctx.beginPath();
    ctx.ellipse(475, 395, 25, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Bali, Lombok, Sumbawa, Flores, Timor
    const nusaTenggara = [
      [530, 425, 14, 10], // Bali
      [560, 427, 16, 11], // Lombok
      [600, 425, 26, 12], // Sumbawa
      [660, 423, 34, 12], // Flores
      [710, 435, 32, 13]  // Timor
    ];
    nusaTenggara.forEach(([ix, iy, rx, ry]) => {
      ctx.beginPath();
      ctx.ellipse(ix, iy, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // 3. Kalimantan (Large central island)
    ctx.beginPath();
    ctx.moveTo(330, 200);
    ctx.lineTo(400, 160);
    ctx.lineTo(460, 180);
    ctx.lineTo(480, 250);
    ctx.lineTo(460, 330);
    ctx.lineTo(400, 345);
    ctx.lineTo(345, 310);
    ctx.lineTo(320, 260);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 4. Sulawesi (Distinctive K-shape island)
    ctx.beginPath();
    // North arm
    ctx.moveTo(520, 220);
    ctx.lineTo(570, 180);
    ctx.lineTo(600, 185);
    ctx.lineTo(580, 215);
    ctx.lineTo(545, 240);
    // East arm
    ctx.lineTo(595, 270);
    ctx.lineTo(585, 290);
    ctx.lineTo(545, 275);
    // Southeast arm
    ctx.lineTo(580, 335);
    ctx.lineTo(560, 345);
    ctx.lineTo(535, 305);
    // South arm
    ctx.lineTo(520, 355);
    ctx.lineTo(505, 350);
    ctx.lineTo(515, 270);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 5. Maluku Islands (Small archipelago cluster)
    const maluku = [
      [640, 230, 14, 24], // Halmahera
      [660, 310, 24, 14], // Seram
      [645, 330, 12, 10], // Ambon
      [680, 370, 16, 20]  // Aru / Kei
    ];
    maluku.forEach(([mx, my, rx, ry]) => {
      ctx.beginPath();
      ctx.ellipse(mx, my, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    // 6. Papua (Bird head and massive eastern island)
    ctx.beginPath();
    ctx.moveTo(740, 250);
    ctx.lineTo(770, 225); // Kepala burung
    ctx.lineTo(820, 260);
    ctx.lineTo(890, 250);
    ctx.lineTo(950, 270);
    ctx.lineTo(950, 375);
    ctx.lineTo(890, 390);
    ctx.lineTo(840, 360);
    ctx.lineTo(790, 340);
    ctx.lineTo(765, 280);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Island Labels
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 15px sans-serif';
    ctx.fillText('SUMATERA', 170, 250);
    ctx.fillText('JAWA', 380, 455);
    ctx.fillText('KALIMANTAN', 400, 260);
    ctx.fillText('SULAWESI', 550, 210);
    ctx.fillText('MALUKU', 655, 270);
    ctx.fillText('PAPUA', 850, 310);

    // Compass Rose / Arah Mata Angin (Top Right)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(920, 90, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Compass Star
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.moveTo(920, 60);
    ctx.lineTo(928, 88);
    ctx.lineTo(920, 85);
    ctx.fill();
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.moveTo(920, 60);
    ctx.lineTo(912, 88);
    ctx.lineTo(920, 85);
    ctx.fill();

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('U', 920, 52);

    // Scale & Legend Bar (Bottom Left)
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(40, 435, 170, 48);
    ctx.strokeStyle = '#475569';
    ctx.lineWidth = 2;
    ctx.strokeRect(40, 435, 170, 48);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText('SKALA 1 : 5.000.000', 125, 450);
    // Black & white alternating scale bar
    for (let b = 0; b < 6; b++) {
      ctx.fillStyle = b % 2 === 0 ? '#000000' : '#ffffff';
      ctx.fillRect(55 + b * 22, 460, 22, 10);
      ctx.strokeStyle = '#000000';
      ctx.lineWidth = 1;
      ctx.strokeRect(55 + b * 22, 460, 22, 10);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.cache.set('petaIndonesia', tex);
    return tex;
  }

  // 40. Poster Pancasila (Official Indonesian 5 Principles Poster)
  public static getPosterPancasilaTexture(): THREE.CanvasTexture {
    if (this.cache.has('posterPancasila')) return this.cache.get('posterPancasila')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 768;
    const ctx = canvas.getContext('2d')!;

    // Clean cream parchment background
    ctx.fillStyle = '#fffdf7';
    ctx.fillRect(0, 0, 512, 768);

    // Gold & dark red frame border
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, 498, 754);
    ctx.strokeStyle = '#dc2626';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 18, 476, 732);

    // Top Header: PANCASILA
    ctx.fillStyle = '#dc2626';
    ctx.font = 'bold 36px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PANCASILA', 256, 60);

    // Gold Garuda Pancasila Emblem graphic
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(256, 125, 45, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('GARUDA', 256, 120);
    ctx.fillText('PANCASILA', 256, 136);

    // Five Principles (Sila 1 - 5)
    const silaList = [
      { num: '1', title: 'Ketuhanan Yang Maha Esa', iconColor: '#facc15', symbol: '★' },
      { num: '2', title: 'Kemanusiaan yang Adil dan Beradab', iconColor: '#eab308', symbol: '⛓' },
      { num: '3', title: 'Persatuan Indonesia', iconColor: '#16a34a', symbol: '🌳' },
      { num: '4', title: 'Kerakyatan yang Dipimpin oleh Hikmat', iconColor: '#dc2626', sub: 'Kebijaksanaan dalam Permusyawaratan/Perwakilan', symbol: '🐂' },
      { num: '5', title: 'Keadilan Sosial bagi Seluruh', iconColor: '#0284c7', sub: 'Rakyat Indonesia', symbol: '🌾' }
    ];

    silaList.forEach((s, idx) => {
      const y = 205 + idx * 105;

      // Card container
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(36, y, 440, 90);
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.strokeRect(36, y, 440, 90);

      // Icon circle badge
      ctx.fillStyle = s.iconColor;
      ctx.beginPath();
      ctx.arc(80, y + 45, 28, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 22px sans-serif';
      ctx.fillText(s.num, 80, y + 45);

      // Text
      ctx.textAlign = 'left';
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 17px sans-serif';
      ctx.fillText(s.title, 122, s.sub ? y + 34 : y + 48);

      if (s.sub) {
        ctx.font = '14px sans-serif';
        ctx.fillStyle = '#475569';
        ctx.fillText(s.sub, 122, y + 58);
      }
    });

    // Bottom Motto: BHINNEKA TUNGGAL IKA
    ctx.textAlign = 'center';
    ctx.fillStyle = '#b45309';
    ctx.fillRect(80, 705, 352, 34);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('BHINNEKA TUNGGAL IKA', 256, 722);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.cache.set('posterPancasila', tex);
    return tex;
  }

  // 41. Poster Aksara Jawa & Unggah-Ungguh Basa Jawa
  public static getPosterAksaraJawaTexture(): THREE.CanvasTexture {
    if (this.cache.has('posterAksaraJawa')) return this.cache.get('posterAksaraJawa')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 768;
    const ctx = canvas.getContext('2d')!;

    ctx.fillStyle = '#fefce8';
    ctx.fillRect(0, 0, 512, 768);

    // Teak timber frame border
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, 498, 754);

    // Green Header
    ctx.fillStyle = '#15803d';
    ctx.fillRect(24, 24, 464, 60);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PASINAON AKSARA JAWA', 256, 46);

    ctx.font = '14px sans-serif';
    ctx.fillStyle = '#fde047';
    ctx.fillText('Aksara Nglegena (20 Carakan)', 256, 70);

    // 4 Rows of Carakan Aksara Jawa with Latin & Meaning
    const rows = [
      { lat: 'Ha   Na   Ca   Ra   Ka', jawa: 'ꦲ   ꦤ   ꦕ   ꦫ   ꦏ', arti: 'Ana utusan (Ada utusan)' },
      { lat: 'Da   Ta   Sa   Wa   La', jawa: 'ꦢ   ꦠ   ꦱ   ꦮ   ꦭ', arti: 'Padha pasulayan (Saling berselisih)' },
      { lat: 'Pa   Dha  Ja   Ya   Nya', jawa: 'ꦥ   ꦝ   ꦗ   ꦪ   ꦚ', arti: 'Padha digdayane (Sama saktinya)' },
      { lat: 'Ma   Ga   Ba   Tha  Nga', jawa: 'ꦩ   ꦒ   ꦧ   ꦛ   ꦔ', arti: 'Padha dadi bathange (Sama jadi mayat)' }
    ];

    rows.forEach((r, idx) => {
      const y = 105 + idx * 108;

      ctx.fillStyle = idx % 2 === 0 ? '#f0fdf4' : '#ffffff';
      ctx.fillRect(32, y, 448, 96);
      ctx.strokeStyle = '#bbf7d0';
      ctx.lineWidth = 2;
      ctx.strokeRect(32, y, 448, 96);

      // Latin
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 20px sans-serif';
      ctx.fillText(r.lat, 256, y + 26);

      // Javanese script
      ctx.fillStyle = '#15803d';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText(r.jawa, 256, y + 54);

      // Meaning
      ctx.fillStyle = '#b45309';
      ctx.font = 'italic 14px sans-serif';
      ctx.fillText(r.arti, 256, y + 80);
    });

    // Lower Section: Sandhangan & Unggah-Ungguh Basa Jawa
    ctx.fillStyle = '#0369a1';
    ctx.fillRect(32, 545, 448, 42);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('UNGGAH-UNGGUH BASA JAWA', 256, 566);

    const levels = [
      '1. Ngoko Lugu: Kanggo kanca sabarakan',
      '2. Ngoko Alus: Ngajeni nanging tetep akrab',
      '3. Krama Lugu: Basa alus resmi sederajat',
      '4. Krama Alus (Inggil): Matur marang wong tuwa & guru'
    ];
    levels.forEach((lvl, i) => {
      ctx.textAlign = 'left';
      ctx.fillStyle = '#334155';
      ctx.font = '13px sans-serif';
      ctx.fillText(lvl, 50, 610 + i * 26);
    });

    // Footer Motto
    ctx.textAlign = 'center';
    ctx.fillStyle = '#16a34a';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('"Ajining Diri Dumunung Saka Lathi"', 256, 735);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.cache.set('posterAksaraJawa', tex);
    return tex;
  }

  // 42. Papan Informasi Kelas (Jadwal Pelajaran & Jadwal Piket)
  public static getPapanInformasiKelasTexture(): THREE.CanvasTexture {
    if (this.cache.has('papanInformasi')) return this.cache.get('papanInformasi')!;

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Whiteboard / pinboard background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 1024, 512);

    // Aluminum frame
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 12;
    ctx.strokeRect(6, 6, 1012, 500);

    // Main Title Header
    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(20, 20, 984, 56);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PAPAN INFORMASI & JADWAL KELAS X SMK/SMA', 512, 48);

    // Left Column: JADWAL PELAJARAN (Width 475)
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(35, 95, 465, 36);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('JADWAL PELAJARAN', 267, 113);

    const jadwalPelajaran = [
      ['Senin', 'Upacara, Basa Jawa, Matematika'],
      ['Selasa', 'IPA, Basa Jawa (Aksara), PJOK'],
      ['Rabu', 'Basa Indonesia, Matematika, IPS'],
      ['Kamis', 'Pendidikan Agama, PPKn, Seni Rupa'],
      ['Jumat', 'Senam Pagi, Adiwiyata, Pramuka'],
      ['Sabtu', 'Literasi Budaya Jawa, Ekstrakurikuler']
    ];

    jadwalPelajaran.forEach(([hari, mapel], idx) => {
      const y = 140 + idx * 50;
      ctx.fillStyle = idx % 2 === 0 ? '#f0f9ff' : '#ffffff';
      ctx.fillRect(35, y, 465, 46);
      ctx.strokeStyle = '#bae6fd';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(35, y, 465, 46);

      ctx.textAlign = 'left';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillStyle = '#0369a1';
      ctx.fillText(hari, 50, y + 23);

      ctx.font = '14px sans-serif';
      ctx.fillStyle = '#1e293b';
      ctx.fillText(mapel, 130, y + 23);
    });

    // Right Column: JADWAL PIKET KEBERSIHAN (Width 475)
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(525, 95, 465, 36);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('JADWAL PIKET KEBERSIHAN KELAS', 757, 113);

    const jadwalPiket = [
      ['Senin', 'Rian, Tiara, Bima, Siti'],
      ['Selasa', 'Danu, Maya, Aditya, Rizki'],
      ['Rabu', 'Putri, Wahyu, Anisa, Dimas'],
      ['Kamis', 'Fajar, Dewi, Bayu, Lestari'],
      ['Jumat', 'Seluruh Siswa (Jumat Bersih Adiwiyata)'],
      ['Sabtu', 'Piket Khusus Taman & Bank Sampah']
    ];

    jadwalPiket.forEach(([hari, regu], idx) => {
      const y = 140 + idx * 50;
      ctx.fillStyle = idx % 2 === 0 ? '#f0fdf4' : '#ffffff';
      ctx.fillRect(525, y, 465, 46);
      ctx.strokeStyle = '#bbf7d0';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(525, y, 465, 46);

      ctx.textAlign = 'left';
      ctx.font = 'bold 15px sans-serif';
      ctx.fillStyle = '#15803d';
      ctx.fillText(hari, 540, y + 23);

      ctx.font = '14px sans-serif';
      ctx.fillStyle = '#1e293b';
      ctx.fillText(regu, 620, y + 23);
    });

    // Bottom Motto Banner
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(35, 455, 955, 40);
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 2;
    ctx.strokeRect(35, 455, 955, 40);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#854d0e';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('★ KELAS BERSIH, BUDAYA SANTUN, SINAU KANTHI MEMPENG ★', 512, 475);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.cache.set('papanInformasi', tex);
    return tex;
  }

  // 43. Official Portrait of President / Vice President
  public static getPresidenPortraitTexture(isPresident: boolean): THREE.CanvasTexture {
    const key = isPresident ? 'portraitPres' : 'portraitVP';
    if (this.cache.has(key)) return this.cache.get(key)!;

    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 340;
    const ctx = canvas.getContext('2d')!;

    // Red-and-White national flag backdrop
    ctx.fillStyle = '#dc2626'; // Red upper
    ctx.fillRect(0, 0, 256, 170);
    ctx.fillStyle = '#ffffff'; // White lower
    ctx.fillRect(0, 170, 256, 170);

    // Gold ornate inner border
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 8;
    ctx.strokeRect(4, 4, 248, 332);

    // Formal Suit Silhouette
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.moveTo(40, 340);
    ctx.lineTo(80, 220);
    ctx.lineTo(128, 245);
    ctx.lineTo(176, 220);
    ctx.lineTo(216, 340);
    ctx.closePath();
    ctx.fill();

    // White Shirt Collar
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(110, 220);
    ctx.lineTo(128, 255);
    ctx.lineTo(146, 220);
    ctx.closePath();
    ctx.fill();

    // Red Tie
    ctx.fillStyle = '#b91c1c';
    ctx.beginPath();
    ctx.moveTo(124, 235);
    ctx.lineTo(132, 235);
    ctx.lineTo(136, 300);
    ctx.lineTo(128, 320);
    ctx.lineTo(120, 300);
    ctx.closePath();
    ctx.fill();

    // Head / Face
    ctx.fillStyle = '#f5c697';
    ctx.beginPath();
    ctx.ellipse(128, 160, 42, 52, 0, 0, Math.PI * 2);
    ctx.fill();

    // Hair / Peci
    ctx.fillStyle = '#09090b';
    ctx.fillRect(90, 105, 76, 35); // Peci hitam nasional

    // Name Plate at Bottom
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(20, 300, 216, 28);
    ctx.strokeStyle = '#d97706';
    ctx.lineWidth = 2;
    ctx.strokeRect(20, 300, 216, 28);

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(isPresident ? 'PRESIDEN RI' : 'WAKIL PRESIDEN RI', 128, 314);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.cache.set(key, tex);
    return tex;
  }

  // 45. Pintu Kayu Sekolah (Authentic School Classroom Door with Glass Slats & Handle)
  public static getPintuKelasTexture(): THREE.CanvasTexture {
    if (this.cache.has('pintuKelas')) return this.cache.get('pintuKelas')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 1024;
    const ctx = canvas.getContext('2d')!;

    // Warm Teak Wood Door base
    ctx.fillStyle = '#78350f';
    ctx.fillRect(0, 0, 512, 1024);

    // Wood grain lines
    for (let i = 0; i < 150; i++) {
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(69, 26, 3, 0.25)' : 'rgba(180, 83, 9, 0.18)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      const x = Math.random() * 512;
      ctx.moveTo(x, 0);
      ctx.lineTo(x + (Math.random() - 0.5) * 30, 1024);
      ctx.stroke();
    }

    // Outer Frame Bevel
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 20;
    ctx.strokeRect(10, 10, 492, 1004);

    // Upper Panel: Frosted Glass Window Slats (Kaca Es Jendela Pintu)
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(60, 80, 392, 380);
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 12;
    ctx.strokeRect(60, 80, 392, 380);

    // Glass Panes Grids
    ctx.strokeStyle = '#64748b';
    ctx.lineWidth = 6;
    // Horizontal divider
    ctx.beginPath();
    ctx.moveTo(60, 270);
    ctx.lineTo(452, 270);
    ctx.stroke();
    // Vertical divider
    ctx.beginPath();
    ctx.moveTo(256, 80);
    ctx.lineTo(256, 460);
    ctx.stroke();

    // Classroom Room Sign Plate on door
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(100, 30, 312, 42);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.strokeRect(102, 32, 308, 38);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 20px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('KELAS X SMK/SMA — BASA JAWA', 256, 51);

    // Lower Inset Wooden Panels (Two beveled panels)
    [520, 750].forEach((py) => {
      ctx.fillStyle = '#542609';
      ctx.fillRect(60, py, 392, 190);
      ctx.strokeStyle = '#270e02';
      ctx.lineWidth = 8;
      ctx.strokeRect(60, py, 392, 190);

      // Inner highlight
      ctx.strokeStyle = 'rgba(254, 215, 170, 0.2)';
      ctx.lineWidth = 3;
      ctx.strokeRect(68, py + 8, 376, 174);
    });

    // Metallic Lever Handle & Keyhole
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(425, 520, 22, 65);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(395, 530, 45, 14); // Handle lever

    // Keyhole
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(436, 565, 4, 0, Math.PI * 2);
    ctx.fill();

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.cache.set('pintuKelas', tex);
    return tex;
  }

  // 46. Majalah Dinding Siswa (Mading Kreatif Kelas X SMK/SMA - Edisi Budaya Jawa)
  public static getMadingTexture(): THREE.CanvasTexture {
    if (this.cache.has('madingKelas')) return this.cache.get('madingKelas')!;

    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Cork board base texture
    ctx.fillStyle = '#d4a373';
    ctx.fillRect(0, 0, 1024, 512);

    // Subtle cork texture specks
    for (let i = 0; i < 3000; i++) {
      ctx.fillStyle = i % 2 === 0 ? 'rgba(180, 120, 60, 0.25)' : 'rgba(250, 220, 180, 0.2)';
      ctx.fillRect(Math.random() * 1024, Math.random() * 512, Math.random() * 4 + 1, Math.random() * 4 + 1);
    }

    // Wooden border frame
    ctx.strokeStyle = '#5c2b0c';
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, 1010, 498);

    // Mading Header Banner
    ctx.fillStyle = '#059669';
    ctx.fillRect(25, 20, 974, 52);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('★ MADING KREATIF KELAS X SMK/SMA — KARYA & BUDAYA JAWA ★', 512, 46);

    // Pinned Article 1: "Guritanku" (Poem paper with cute pink pushpin)
    ctx.fillStyle = '#fef08a'; // yellow sticky paper
    ctx.fillRect(40, 90, 290, 390);
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 2;
    ctx.strokeRect(40, 90, 290, 390);

    // Pink pushpin
    ctx.fillStyle = '#ec4899';
    ctx.beginPath();
    ctx.arc(185, 96, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#854d0e';
    ctx.font = 'bold 18px sans-serif';
    ctx.fillText('Guritan: "Endahe Negriku"', 185, 125);
    ctx.fillStyle = '#713f12';
    ctx.font = 'italic 13px sans-serif';
    ctx.fillText('Karya: Bima Putra (Kelas X SMK/SMA)', 185, 148);

    const poemLines = [
      'Ijo royo-royo sesawangan iki,',
      'Gunung dhuwur ngayomi bumi,',
      'Sawah jembar amber pari,',
      'Guyub rukun sedulur sami.',
      '',
      'Basa Jawa aja nganti lali,',
      'Warisan leluhur kudu dadi kanti,',
      'Nata trapsila luhuring budi,',
      'Kuncara lestari ing sanubari.'
    ];
    ctx.font = '13px sans-serif';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#1e293b';
    poemLines.forEach((line, idx) => {
      ctx.fillText(line, 55, 180 + idx * 24);
    });

    // Pinned Article 2: Student Drawing of "Omah Joglo" (Center paper with blue pushpin)
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(355, 90, 310, 390);
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 2;
    ctx.strokeRect(355, 90, 310, 390);

    // Blue pushpin
    ctx.fillStyle = '#3b82f6';
    ctx.beginPath();
    ctx.arc(510, 96, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#0369a1';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText('Gambar: Omah Tradisional Joglo', 510, 125);

    // Drawing box
    ctx.fillStyle = '#f0fdf4';
    ctx.fillRect(375, 145, 270, 180);
    ctx.strokeStyle = '#86efac';
    ctx.strokeRect(375, 145, 270, 180);

    // Cartoon Joglo House Roof
    ctx.fillStyle = '#b45309';
    ctx.beginPath();
    ctx.moveTo(510, 160);
    ctx.lineTo(440, 210);
    ctx.lineTo(580, 210);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#d97706';
    ctx.beginPath();
    ctx.moveTo(435, 210);
    ctx.lineTo(395, 245);
    ctx.lineTo(625, 245);
    ctx.lineTo(585, 210);
    ctx.closePath();
    ctx.fill();

    // House walls & columns
    ctx.fillStyle = '#78350f';
    ctx.fillRect(430, 245, 160, 60);
    ctx.fillStyle = '#fde047';
    ctx.fillRect(490, 260, 40, 45); // Door

    ctx.fillStyle = '#15803d';
    ctx.font = '13px sans-serif';
    ctx.fillText('Juara 1 Lomba Nggambar Budaya', 510, 345);
    ctx.fillStyle = '#475569';
    ctx.font = 'italic 12px sans-serif';
    ctx.fillText('Dening: Siti Nur Aisyah', 510, 368);

    // Pinned Article 3: "Warta Kelas & Prestasi" (Right paper with red pushpin)
    ctx.fillStyle = '#fce7f3'; // pink paper
    ctx.fillRect(690, 90, 290, 390);
    ctx.strokeStyle = '#f472b6';
    ctx.lineWidth = 2;
    ctx.strokeRect(690, 90, 290, 390);

    // Red pushpin
    ctx.fillStyle = '#ef4444';
    ctx.beginPath();
    ctx.arc(835, 96, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#9d174d';
    ctx.font = 'bold 17px sans-serif';
    ctx.fillText('Kabar Apik & Motivasi', 835, 125);

    const motivationList = [
      '★ Regu Melati Juara Cerdas Cermat',
      '★ Program Kamis Membaca Aksara',
      '★ Jaga Kebersihan Kelas Kita!',
      '',
      '"Sapa nandur bakal ngundhuh,',
      'sapa temen bakal tinemu."',
      '',
      'Ayo padha sinau kanthi bungah!',
      '- Wali Kelas X, Pak Budi'
    ];
    ctx.textAlign = 'left';
    ctx.font = '13px sans-serif';
    ctx.fillStyle = '#4c0519';
    motivationList.forEach((line, idx) => {
      ctx.fillText(line, 705, 170 + idx * 24);
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.cache.set('madingKelas', tex);
    return tex;
  }

  // 47. Poster Pepak & Paribasan Budaya Jawa
  public static getPosterBudayaJawaTexture(): THREE.CanvasTexture {
    if (this.cache.has('posterBudayaJawa')) return this.cache.get('posterBudayaJawa')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 768;
    const ctx = canvas.getContext('2d')!;

    // Parchment texture
    ctx.fillStyle = '#fdfbf7';
    ctx.fillRect(0, 0, 512, 768);

    // Traditional Batik/Wood border
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 14;
    ctx.strokeRect(7, 7, 498, 754);

    // Header
    ctx.fillStyle = '#854d0e';
    ctx.fillRect(24, 24, 464, 60);

    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('PARIBASAN & WEWALAER JAWA', 256, 46);

    ctx.font = '14px sans-serif';
    ctx.fillStyle = '#fef08a';
    ctx.fillText('Piwulang Luhur & Budi Pekerti', 256, 68);

    // 5 Classical Javanese Proverbs (Paribasan & Makna)
    const proverbs = [
      { jawa: '1. Mikul dhuwur mendhem jero', arti: 'Njunjung drajate wong tuwa & nyimpen wewadi.' },
      { jawa: '2. Alon-alon waton kelakon', arti: 'Tumindak kanthi ati-ati lan slamet tekeng sedya.' },
      { jawa: '3. Becik ketitik ala ketara', arti: 'Tumindak becik utawa ala mesthi bakal ketok ing tembe.' },
      { jawa: '4. Sapa temen bakal tinemu', arti: 'Sing sapa sregep lan tlaten mesthi bakal nggayuh cita-cita.' },
      { jawa: '5. Rukun agawe santosa', arti: 'Guyub rukun marakake kuwat lan rahayu.' }
    ];

    proverbs.forEach((p, idx) => {
      const y = 100 + idx * 95;
      ctx.fillStyle = idx % 2 === 0 ? '#fefce8' : '#ffffff';
      ctx.fillRect(32, y, 448, 85);
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 2;
      ctx.strokeRect(32, y, 448, 85);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#78350f';
      ctx.font = 'bold 17px sans-serif';
      ctx.fillText(p.jawa, 45, y + 26);

      ctx.fillStyle = '#475569';
      ctx.font = '13.5px sans-serif';
      ctx.fillText(p.arti, 45, y + 54);
    });

    // Lower section: Tembang Macapat 11 Werna
    ctx.fillStyle = '#065f46';
    ctx.fillRect(32, 580, 448, 38);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 16px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('11 TEMBANG MACAPAT', 256, 599);

    const macapat = 'Mijil, Kinanthi, Sinom, Asmaradana, Dhandhanggula,\nGambuh, Maskumambang, Durma, Pangkur, Megatruh, Pocung.';
    ctx.fillStyle = '#1e293b';
    ctx.font = '13px sans-serif';
    const lines = macapat.split('\n');
    lines.forEach((l, i) => {
      ctx.fillText(l, 256, 638 + i * 22);
    });

    // Footer Motto
    ctx.fillStyle = '#854d0e';
    ctx.font = 'bold 14px sans-serif';
    ctx.fillText('"Urip Iku Urup — Migunani Tumrap Liyan"', 256, 735);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    this.cache.set('posterBudayaJawa', tex);
    return tex;
  }

  // 45. Tekstur Ubin Keramik Terakota Tradisional Rumah Jawa (House Floor)
  public static getHouseFloorTexture(): THREE.CanvasTexture {
    if (this.cache.has('houseFloor')) return this.cache.get('houseFloor')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Mortar grout background
    ctx.fillStyle = '#261208';
    ctx.fillRect(0, 0, 512, 512);

    const gridSize = 4;
    const tileSize = 512 / gridSize; // 128px per tile
    const grout = 4; // 4px grout gap

    for (let row = 0; row < gridSize; row++) {
      for (let col = 0; col < gridSize; col++) {
        const x = col * tileSize + grout / 2;
        const y = row * tileSize + grout / 2;
        const w = tileSize - grout;
        const h = tileSize - grout;

        // Subtle per-tile color variation in warm terracotta / amber clay
        const seed = Math.sin(row * 12.9898 + col * 78.233) * 43758.5453;
        const rnd = seed - Math.floor(seed);
        const rVal = Math.floor(175 + rnd * 25);
        const gVal = Math.floor(75 + rnd * 18);
        const bVal = Math.floor(25 + rnd * 12);

        // Tile body base gradient
        const grad = ctx.createLinearGradient(x, y, x + w, y + h);
        grad.addColorStop(0, `rgb(${rVal + 12}, ${gVal + 8}, ${bVal + 6})`);
        grad.addColorStop(0.5, `rgb(${rVal}, ${gVal}, ${bVal})`);
        grad.addColorStop(1, `rgb(${rVal - 14}, ${gVal - 8}, ${bVal - 5})`);
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, w, h);

        // Clay tile bevel edges (3D relief effect)
        ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
        ctx.fillRect(x, y, w, 2); // top highlight
        ctx.fillRect(x, y, 2, h); // left highlight
        ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
        ctx.fillRect(x, y + h - 2, w, 2); // bottom shadow
        ctx.fillRect(x + w - 2, y, 2, h); // right shadow

        // Inner decorative border line
        ctx.strokeStyle = 'rgba(254, 240, 138, 0.25)';
        ctx.lineWidth = 1.5;
        ctx.strokeRect(x + 10, y + 10, w - 20, h - 20);

        // Classic Javanese encaustic tile central rosette motif (motif ceplok bunga Jawa)
        const cx = x + w / 2;
        const cy = y + h / 2;

        // Central rosette circle
        ctx.beginPath();
        ctx.arc(cx, cy, 26, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(254, 243, 199, 0.32)';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(cx, cy, 18, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(217, 119, 6, 0.35)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // 4 floral petals (Kawung / Cengkeh motif)
        const petalDist = 14;
        const petalRadius = 8;
        const angles = [0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2];
        angles.forEach(ang => {
          const px = cx + Math.cos(ang) * petalDist;
          const py = cy + Math.sin(ang) * petalDist;
          ctx.beginPath();
          ctx.arc(px, py, petalRadius, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(254, 240, 138, 0.24)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(180, 83, 9, 0.35)';
          ctx.lineWidth = 1;
          ctx.stroke();
        });

        // Center amber jewel dot
        ctx.beginPath();
        ctx.arc(cx, cy, 5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(251, 191, 36, 0.6)';
        ctx.fill();

        // 4 corner fan accents on each tile
        const corners = [
          [x + 14, y + 14],
          [x + w - 14, y + 14],
          [x + 14, y + h - 14],
          [x + w - 14, y + h - 14]
        ];
        corners.forEach(([kx, ky]) => {
          ctx.beginPath();
          ctx.arc(kx, ky, 6, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(254, 240, 138, 0.2)';
          ctx.fill();
        });
      }
    }

    // Micro-stipple noise for realistic clay/terracotta stone surface
    for (let i = 0; i < 4000; i++) {
      const nx = Math.random() * 512;
      const ny = Math.random() * 512;
      const light = Math.random() > 0.5;
      ctx.fillStyle = light ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0, 0, 0, 0.05)';
      ctx.fillRect(nx, ny, 1.5, 1.5);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    this.cache.set('houseFloor', tex);
    return tex;
  }

  // 46. Tekstur Dinding Plesteran & Panel Kayu Rumah Jawa (House Wall)
  public static getHouseWallTexture(): THREE.CanvasTexture {
    if (this.cache.has('houseWall')) return this.cache.get('houseWall')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // A. Upper 75% wall: Warm textured cream/ivory plaster
    const plasterGrad = ctx.createLinearGradient(0, 0, 0, 390);
    plasterGrad.addColorStop(0, '#fefce8');
    plasterGrad.addColorStop(0.5, '#fef9c3');
    plasterGrad.addColorStop(1, '#fef08a');
    ctx.fillStyle = plasterGrad;
    ctx.fillRect(0, 0, 512, 390);

    // Subtle plaster stippling & trowel texture strokes
    for (let i = 0; i < 3500; i++) {
      const px = Math.random() * 512;
      const py = Math.random() * 385;
      const isLight = Math.random() > 0.45;
      ctx.fillStyle = isLight ? 'rgba(255, 255, 255, 0.08)' : 'rgba(120, 53, 15, 0.035)';
      const sz = 1 + Math.random() * 2.5;
      ctx.fillRect(px, py, sz, sz);
    }

    // Soft horizontal subtle plaster banding (dinding lepa bertekstur halus)
    for (let y = 15; y < 380; y += 38) {
      ctx.fillStyle = 'rgba(217, 119, 6, 0.025)';
      ctx.fillRect(0, y, 512, 1.5);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.fillRect(0, y + 1.5, 512, 1.5);
    }

    // B. Wooden Wainscoting Dividing Molding (Lis Kayu Pemisah Dinding) at Y = 385 to 405
    const moldingGrad = ctx.createLinearGradient(0, 385, 0, 405);
    moldingGrad.addColorStop(0, '#78350f');
    moldingGrad.addColorStop(0.2, '#b45309');
    moldingGrad.addColorStop(0.6, '#451a03');
    moldingGrad.addColorStop(1, '#2b1002');
    ctx.fillStyle = moldingGrad;
    ctx.fillRect(0, 385, 512, 20);

    // Highlight on top edge of molding
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.fillRect(0, 385, 512, 2);
    // Shadow under molding
    ctx.fillStyle = 'rgba(0, 0, 0, 0.45)';
    ctx.fillRect(0, 403, 512, 3);

    // C. Lower 22% wall: Rich Teak Wood Wainscot Panels (Panel Kayu Jati Dinding Bawah)
    // Y = 405 to 512
    const woodGrad = ctx.createLinearGradient(0, 405, 0, 512);
    woodGrad.addColorStop(0, '#58240a');
    woodGrad.addColorStop(0.5, '#451a03');
    woodGrad.addColorStop(1, '#331302');
    ctx.fillStyle = woodGrad;
    ctx.fillRect(0, 405, 512, 107);

    // Teak wood vertical grain lines
    for (let i = 0; i < 280; i++) {
      const gx = Math.random() * 512;
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(30, 10, 2, 0.35)' : 'rgba(180, 83, 9, 0.2)';
      ctx.lineWidth = 0.8 + Math.random() * 1.5;
      ctx.beginPath();
      ctx.moveTo(gx, 405);
      ctx.lineTo(gx + (Math.random() - 0.5) * 4, 512);
      ctx.stroke();
    }

    // Vertical panel grooves every 64 pixels (Panel kayu berjejer)
    for (let px = 0; px <= 512; px += 64) {
      // Groove shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
      ctx.fillRect(px - 1, 405, 2, 107);
      // Groove highlight
      ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.fillRect(px + 1, 405, 1, 107);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    this.cache.set('houseWall', tex);
    return tex;
  }

  // 47. Tekstur Dinding Plesteran Bata Tembok Sekolah (Classroom Upper Wall)
  public static getSchoolWallTexture(): THREE.CanvasTexture {
    if (this.cache.has('schoolWall')) return this.cache.get('schoolWall')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Base luminous classroom ivory/off-white paint
    const bgGrad = ctx.createLinearGradient(0, 0, 0, 512);
    bgGrad.addColorStop(0, '#f8fafc');
    bgGrad.addColorStop(0.5, '#f1f5f9');
    bgGrad.addColorStop(1, '#e2e8f0');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, 512, 512);

    // Subtle painted masonry brick courses (8 courses, 64px each)
    const courses = 8;
    const courseH = 512 / courses;
    for (let r = 0; r < courses; r++) {
      const y = r * courseH;

      // Soft mortar course line (subtle painted relief)
      ctx.fillStyle = 'rgba(148, 163, 184, 0.2)';
      ctx.fillRect(0, y, 512, 1.5);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.fillRect(0, y + 1.5, 512, 1.5);

      // Vertical brick joints (every 128px, staggered)
      const offset = (r % 2) * 64;
      for (let x = offset; x < 512; x += 128) {
        ctx.fillStyle = 'rgba(148, 163, 184, 0.16)';
        ctx.fillRect(x, y, 1.5, courseH);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
        ctx.fillRect(x + 1.5, y, 1.5, courseH);
      }
    }

    // Micro-stipple paint roller texture across the wall
    for (let i = 0; i < 4500; i++) {
      const px = Math.random() * 512;
      const py = Math.random() * 512;
      const isBright = Math.random() > 0.48;
      ctx.fillStyle = isBright ? 'rgba(255, 255, 255, 0.12)' : 'rgba(71, 85, 105, 0.035)';
      const sz = 1 + Math.random() * 2;
      ctx.fillRect(px, py, sz, sz);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    this.cache.set('schoolWall', tex);
    return tex;
  }

  // 48. Tekstur Wainscoting Kayu Jati Dinding Bawah Kelas (Classroom Wainscot)
  public static getSchoolWainscotTexture(): THREE.CanvasTexture {
    if (this.cache.has('schoolWainscot')) return this.cache.get('schoolWainscot')!;

    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const ctx = canvas.getContext('2d')!;

    // Base rich teak wood tone
    const woodGrad = ctx.createLinearGradient(0, 0, 0, 512);
    woodGrad.addColorStop(0, '#54280f');
    woodGrad.addColorStop(0.5, '#431d09');
    woodGrad.addColorStop(1, '#2f1304');
    ctx.fillStyle = woodGrad;
    ctx.fillRect(0, 0, 512, 512);

    // 8 vertical teak slats (64px wide each)
    const slats = 8;
    const slatW = 512 / slats;

    for (let s = 0; s < slats; s++) {
      const sx = s * slatW;

      // Vertical teak wood grain lines within slat
      for (let g = 0; g < 40; g++) {
        const gx = sx + Math.random() * (slatW - 4) + 2;
        ctx.strokeStyle = g % 2 === 0 ? 'rgba(20, 8, 2, 0.38)' : 'rgba(180, 83, 9, 0.18)';
        ctx.lineWidth = 0.8 + Math.random() * 1.6;
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx + (Math.random() - 0.5) * 6, 512);
        ctx.stroke();
      }

      // Vertical panel bevel shadow & highlight between slats
      ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
      ctx.fillRect(sx, 0, 2.5, 512);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.fillRect(sx + 2.5, 0, 1.5, 512);
    }

    // Top chair-rail molding profile (0 to 36px)
    const railGrad = ctx.createLinearGradient(0, 0, 0, 36);
    railGrad.addColorStop(0, '#78350f');
    railGrad.addColorStop(0.3, '#b45309');
    railGrad.addColorStop(0.7, '#451a03');
    railGrad.addColorStop(1, '#1e0c03');
    ctx.fillStyle = railGrad;
    ctx.fillRect(0, 0, 512, 36);

    // Molding highlight on top edge
    ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
    ctx.fillRect(0, 0, 512, 2.5);
    // Molding drop shadow on bottom
    ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
    ctx.fillRect(0, 34, 512, 4);

    // Bottom baseboard trim profile (480 to 512px)
    const baseGrad = ctx.createLinearGradient(0, 480, 0, 512);
    baseGrad.addColorStop(0, '#3a1605');
    baseGrad.addColorStop(1, '#200b02');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 480, 512, 32);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.fillRect(0, 480, 512, 1.5);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    this.cache.set('schoolWainscot', tex);
    return tex;
  }
}
