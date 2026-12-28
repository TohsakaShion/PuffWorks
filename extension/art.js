// PuffWorks character art. Each drawing fits a transparent 200-unit square.
(() => {
  'use strict';
  const paths = new Map();
  const path = d => {
    if (!paths.has(d)) paths.set(d, new Path2D(d));
    return paths.get(d);
  };
  const cocoa = '#673932';
  const cream = '#fff3d7';
  const gold = '#ffb054';
  const stripe = '#e77831';
  function paint(c, d, fill, stroke, width = 4) {
    const p = path(d);
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(p); }
  }
  function oval(c, x, y, w, h, color) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    c.fill();
  }
  function wash(c, from, to, a, b) {
    const g = c.createLinearGradient(0, from, 0, to);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    return g;
  }
  function pivot(c, x, y, angle) {
    c.translate(x, y);
    c.rotate(angle);
    c.translate(-x, -y);
  }
  function start(c, x, y, size) {
    c.translate(x, y);
    c.scale(size / 200, size / 200);
    c.translate(-100, -100);
    c.lineCap = 'round';
    c.lineJoin = 'round';
  }
  function blink(time) {
    const phase = time % 4.3;
    return phase > 3.05 && phase < 3.18;
  }
  const tail = 'M111 149 Q146 165 143 140 C140 115 154 100 172 102 C190 103 196 121 184 127 C175 132 173 122 168 132 C162 145 179 181 143 186 Q115 190 104 168 Z';
  const leftFoot = 'M55 165 C44 176 48 190 62 191 L78 191 C93 191 96 180 90 170 Z';
  const rightFoot = 'M98 168 Q90 190 107 191 L124 191 C141 191 141 171 128 163 Z';
  const suit = 'M70 109 Q42 128 55 161 Q58 180 93 181 Q130 182 136 161 Q144 127 116 109 Z';
  const leftArm = 'M57 119 C45 117 30 131 30 146 L55 158 Q68 150 71 129 Z';
  const rightArm = 'M117 125 Q139 111 146 137 Q151 151 138 157 Q121 163 114 149 Z';
  const leftPaw = 'M51 139 C42 129 27 133 25 144 C22 156 33 164 45 161 Q61 160 60 150 Q60 142 51 139 Z';
  const rightPaw = 'M141 143 Q133 133 119 139 C105 144 108 160 125 162 Q143 164 146 151 Q147 145 141 143 Z';
  const earL = 'M32 78 Q18 30 25 22 C30 16 49 26 69 42 Z';
  const earR = 'M118 42 C140 23 157 15 162 22 Q169 29 155 79 Z';
  const face = 'M34 66 C40 37 72 29 94 31 Q142 29 153 66 Q162 75 161 90 L166 94 Q167 98 159 101 L162 106 Q159 113 150 115 C136 129 118 132 94 132 Q51 132 36 115 Q26 113 24 106 L28 101 Q20 98 21 94 L26 90 Q25 77 34 66 Z';
  const dome = 'M41 56 Q45 9 94 12 Q142 10 147 56 Z';
  const rib = 'M81 37 L79 16 Q79 9 86 9 L101 9 Q108 9 108 16 L106 37 Z';
  const brim = 'M38 52 C58 45 126 45 149 52 C158 55 157 65 146 65 Q94 61 41 65 C30 66 28 55 38 52 Z';
  const pencil = 'M0 -60 L10 -33 L10 38 Q10 44 4 44 L-4 44 Q-10 44 -10 38 L-10 -33 Z';
  function catTail(c, angle, edge) {
    c.save();
    pivot(c, 136, 166, angle);
    if (edge) paint(c, tail, '#fff', '#fff', 12);
    else {
      paint(c, tail, gold);
      c.save();
      c.clip(path(tail));
      paint(c, 'M163 99 Q164 119 177 135 L200 131 L197 90 Z', cream);
      paint(c, 'M139 124 Q153 121 164 134 Q151 131 139 136 Z M175 143 Q162 146 152 142 Q157 153 174 155 Z M168 172 Q152 171 149 158 Q148 171 157 181 Z', stripe);
      c.restore();
      paint(c, tail, null, cocoa);
    }
    c.restore();
  }
  function tool(c, angle, edge) {
    c.save();
    c.translate(33, 143);
    c.rotate(angle);
    if (edge) paint(c, pencil, '#fff', '#fff', 12);
    else {
      paint(c, pencil, '#ffcf3f');
      paint(c, 'M0 -60 L10 -33 L4 -36 L0 -33 L-5 -36 L-10 -33 Z', '#ffe3b7');
      paint(c, 'M0 -60 L4.5 -48 Q0 -46 -4.5 -48 Z', '#363248');
      paint(c, 'M4 -36 L9 -33 V30 H4 Z', '#f09925');
      paint(c, 'M-6 -30 V17', null, '#fff4a3', 2.7);
      paint(c, 'M-10 30 H10 V39 Q9 44 4 44 H-4 Q-10 44 -10 39 Z', '#ff8180');
      paint(c, 'M-10 21 H10 V31 H-10 Z', '#c9e9e9', cocoa, 2.6);
      paint(c, pencil, null, cocoa, 3.8);
    }
    c.restore();
  }
  function outfit(c) {
    for (const d of [leftFoot, rightFoot]) paint(c, d, cream, cocoa);
    paint(c, 'M59 189 Q56 183 60 181 M117 189 Q114 183 118 181', null, '#b86e4d', 2.5);
    paint(c, suit, wash(c, 126, 180, '#58d6c9', '#2193a4'), cocoa);
    paint(c, 'M70 112 L77 138 L111 138 L117 112 Z', cream, cocoa, 3);
    paint(c, 'M82 151 H107 V161 Q95 174 82 161 Z', '#72d6cf', '#246885', 2.7);
    paint(c, 'M88 156 H101', null, '#dbfff3', 2.5);
    for (const x of [72, 116]) {
      oval(c, x, 140, 6, 6, cocoa);
      oval(c, x, 140, 3.5, 3.5, '#ffdc54');
    }
    paint(c, leftArm, gold, cocoa);
    paint(c, rightArm, gold, cocoa);
    paint(c, 'M136 129 L126 135 Q132 136 141 134 Z', stripe);
  }
  function paws(c) {
    for (const d of [leftPaw, rightPaw]) paint(c, d, cream, cocoa, 3.8);
    paint(c, 'M33 142 Q30 145 31 149 M40 143 Q37 147 38 151 M123 160 Q120 156 123 152 M132 159 Q129 156 132 152', null, '#c37a59', 2.6);
  }
  function helmet(c, edge) {
    c.save();
    pivot(c, 94, 54, -.048);
    if (edge) {
      for (const d of [dome, rib, brim]) paint(c, d, '#fff', '#fff', 12);
    } else {
      paint(c, dome, wash(c, 17, 56, '#fff47f', '#ffb30d'), cocoa);
      paint(c, 'M82 39 L79 16 Q79 9 86 9 L101 9 Q108 9 108 16 L106 39', '#ffda32', cocoa, 3.6);
      paint(c, 'M86 22 V17 H101 M53 40 Q57 30 68 26', null, '#fffad5', 4);
      paint(c, 'M130 33 Q135 42 135 51', null, '#f69c19', 5);
      paint(c, brim, wash(c, 50, 64, '#ffeb6b', '#ffba15'), cocoa);
      paint(c, 'M43 56 Q65 52 80 53', null, '#fffacc', 3);
      oval(c, 94, 40, 16, 16, cocoa);
      oval(c, 94, 40, 13, 13, '#fffceb');
      paint(c, 'M91 32 H97 V37 H102 V43 H97 V48 H91 V43 H86 V37 H91 Z', '#159594');
    }
    c.restore();
  }
  function head(c, closed, edge) {
    if (edge) {
      for (const d of [earL, earR, face]) paint(c, d, '#fff', '#fff', 12);
    } else {
      for (const d of [earL, earR]) paint(c, d, gold, cocoa);
      paint(c, 'M38 62 Q29 36 33 31 Q43 36 50 46 Z M137 46 Q147 35 155 31 Q158 38 149 64 Z', '#ff9282', '#ad5538', 2.5);
      paint(c, face, wash(c, 55, 122, '#ffaf46', '#ffcb80'));
      c.save();
      c.clip(path(face));
      paint(c, 'M15 104 C58 119 62 110 79 100 Q93 91 108 100 C125 110 130 119 170 104 V140 H15 Z', cream);
      paint(c, 'M78 56 Q78 71 71 75 Q68 73 66 56 Z M85 56 Q90 79 94 77 Q99 78 103 56 Z M109 56 Q111 76 115 74 Q118 73 122 56 Z M21 71 Q37 69 47 82 Q31 79 21 83 Z M23 87 Q35 84 44 91 Q34 91 23 97 Z M165 71 Q151 69 141 82 Q157 79 165 83 Z M165 87 Q153 84 144 91 Q154 91 165 97 Z', stripe);
      c.restore();
      paint(c, face, null, cocoa, 4.4);
      oval(c, 48, 102, 11, 6, '#ff9580');
      oval(c, 140, 102, 11, 6, '#ff9580');
      if (closed) {
        paint(c, 'M53 91 Q62 80 71 91 M117 91 Q126 80 135 91', null, cocoa, 5);
      } else {
        for (const x of [62, 126]) {
          oval(c, x, 88, 9.5, 11.5, '#462939');
          oval(c, x, 93, 5.5, 3.8, '#aa6035');
          oval(c, x - 3, 84, 3.7, 3.7, '#fff');
          oval(c, x + 3.5, 91, 1.7, 1.7, '#fff3b9');
        }
      }
      paint(c, 'M82 105 Q87 115 94 105 Q101 115 106 105', null, cocoa, 3.4);
      paint(c, 'M89 100 Q94 98 99 100 Q99 103 94 106 Q89 103 89 100 Z', cocoa, cocoa, 1.4);
      paint(c, 'M26 100 L16 97 M30 108 L21 111 M161 100 L172 97 M157 108 L167 111', null, cocoa, 3);
    }
    helmet(c, edge);
  }
  function leader(c, x, y, size, time = 0) {
    if (!(size > 0)) return;
    const wag = .066 * Math.sin(time * 3.7);
    const tilt = -.39 + .046 * Math.sin(time * 3.1);
    c.save();
    start(c, x, y, size);
    catTail(c, wag, true);
    for (const d of [leftFoot, rightFoot, suit, leftArm, rightArm, leftPaw, rightPaw]) paint(c, d, '#fff', '#fff', 12);
    tool(c, tilt, true);
    head(c, false, true);
    catTail(c, wag, false);
    outfit(c);
    head(c, blink(time), false);
    tool(c, tilt, false);
    paws(c);
    c.restore();
  }

  const cloud = 'M43 155 C6 155 1 101 33 90 C27 61 57 45 78 58 C93 25 146 26 155 77 C191 77 202 132 168 148 Q159 153 149 153 Q131 177 103 162 Q74 181 57 155 Z';
  function helper(c, x, y, size, time = 0, i = 0) {
    if (!(size > 0)) return;
    const phase = time + i * .623;
    c.save();
    start(c, x, y, size);
    paint(c, cloud, '#fff', '#fff', 15);
    paint(c, cloud, wash(c, 106, 166, '#ffffff', '#cff0ff'), '#72b9ec', 7.5);
    paint(c, 'M42 87 Q41 67 60 67 M92 60 Q106 46 123 52', null, '#dff4ff', 6);
    oval(c, 45, 122, 13, 7.5, '#ffb6b0');
    oval(c, 154, 122, 13, 7.5, '#ffb6b0');
    const navy = '#29456d';
    if (blink(phase)) {
      paint(c, 'M52 108 Q61 98 70 108 M129 108 Q138 98 147 108', null, navy, 7.5);
    } else {
      for (const cx of [61, 138]) {
        oval(c, cx, 104, 9, 12, navy);
        if (size >= 22) oval(c, cx - 2.6, 100, 3.2, 3.2, '#fff');
      }
    }
    paint(c, 'M87 115 Q99 131 112 115', null, navy, 7);
    c.save();
    pivot(c, 157, 56, .16 * Math.sin(phase * 4));
    paint(c, 'M157 34 Q160 52 176 56 Q160 60 157 78 Q153 60 137 56 Q153 52 157 34 Z', '#ffdb65', '#fff', 6);
    paint(c, 'M157 34 Q160 52 176 56 Q160 60 157 78 Q153 60 137 56 Q153 52 157 34 Z', '#ffdb65', '#ef9e38', 3);
    c.restore();
    c.restore();
  }
  self.PuffArt = Object.freeze({leader, helper});
})();
