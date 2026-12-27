// The houses of an old year (world/PastVisit): walls pierced as they were before window glass. An opening is narrow
// and high in the wall, the street floor is nearly blank, and what shuts it is a wooden lattice or a board shutter.
// Compiled into the façade material only while a visit to the past is on (`PAST`), so the game of today pays nothing.
//
// uPast: 1  antiquity and the early Middle Ages: few small openings, a stone lintel
//        2  the later East: round-headed lights in pairs, latticed, small grilled ones at the street
//        3  the later West: a stone frame, board shutters or a lattice leaf (the gelosias of Portugal)

/** the layout: goes where the windows' own layouts are, in both façade materials */
export const PAST_LAYOUT = /* glsl */ `
      #ifdef PAST
      uniform float uPast;
      #define OLD true
      float pastRoll(vec2 cell, float salt) { return seeded(vec3(cell + vColor.rg * 37.0, 0.0), salt); }
      CityWin pastWindow(vec2 cell, vec2 cellM, float cols) {
        float r = pastRoll(cell, 51.7), size = 0.86 + 0.28 * pastRoll(cell, 58.1);
        bool street = cell.y <= 0.0;
        CityWin w;
        w.kind = 9.0; w.off = vec2(0.0);
        if (uPast < 1.5) {
          w.share = street ? 0.34 : 0.56;
          w.open = step(r, w.share);
          w.size = (street ? vec2(0.19, 0.26) : vec2(0.31, 0.45)) * size;
          w.off.y = cellM.y * (street ? 0.25 : 0.11);
        } else if (uPast < 2.5) {
          if (street) {
            w.share = 0.4;
            w.open = step(r, w.share);
            w.size = vec2(0.27, 0.33) * size;
            w.off.y = cellM.y * 0.22;
          } else {
            // two lights lean on one pier, then a blank bay
            float m = mod(cell.x, 3.0);
            w.share = 0.67;
            w.open = cols < 2.0 ? 1.0 : m > 1.5 || (m < 0.5 && cell.x > cols - 1.5) ? 0.0 : 1.0;
            w.size = min(vec2(0.37, 0.76), cellM * vec2(0.3, 0.33));
            w.off = vec2(cols < 2.0 ? 0.0 : (m < 0.5 ? 1.0 : -1.0) * (cellM.x * 0.5 - w.size.x - 0.1), cellM.y * 0.03);
          }
        } else {
          w.share = street ? 0.5 : 0.84;
          w.open = step(r, w.share);
          w.size = street ? vec2(0.31, 0.36) : vec2(0.42, 0.62);
          w.off.y = cellM.y * (street ? 0.17 : 0.02);
        }
        w.size = min(w.size, cellM * vec2(0.36, 0.4));
        w.off.y = min(w.off.y, cellM.y * 0.44 - w.size.y);
        return w;
      }
      bool pastRound(vec2 cell) { return uPast > 1.5 && uPast < 2.5 && cell.y > 0.0; }
      // metres outside (over 0) an opening of half size h, round-headed or square
      float pastEdge(vec2 q, vec2 h, bool round) {
        float spring = h.y - h.x;
        return round && q.y > spring ? length(vec2(q.x, q.y - spring)) - h.x : max(abs(q.x) - h.x, abs(q.y) - h.y);
      }
      vec3 pastTimber() {
        float r = seeded(vColor, 66.3);
        return mix(vec3(0.082, 0.047, 0.025), vec3(0.205, 0.142, 0.088), r);
      }
      // upright boards with two battens: their tone at q, metres from the leaf's middle
      vec3 pastBoards(vec2 q, float half_, float px) {
        float fine = 1.0 - smoothstep(0.012, 0.05, px);
        float board = floor(q.x / 0.17), gap = abs(fract(q.x / 0.17) - 0.5);
        float batten = 1.0 - smoothstep(0.045, 0.045 + px + 0.004, abs(abs(q.y) - half_ * 0.62));
        vec3 wood = pastTimber() * (0.86 + 0.3 * fract(sin(board * 12.9 + vColor.r * 40.0) * 43.7));
        return wood * (1.0 - 0.6 * smoothstep(0.42, 0.48, gap) * fine) * (1.0 + 0.32 * batten);
      }
      #else
      #define OLD false
      #endif
`;

/** a window close by: sets the opening's cover g, its colour and how much of it is shut, and dresses the wall round it */
export const PAST_WINDOW = /* glsl */ `
              if (OLD) {
              #ifdef PAST
                vec2 q = p - cwAvg.off, h = cwAvg.size;
                float px = max(aa.x, aa.y), open = doorCell ? 0.0 : cwAvg.open;
                bool round = pastRound(floor(uv));
                float edge = pastEdge(q, h, round);
                float roll = pastRoll(floor(uv), 63.9);
                vec3 stone = mix(vPigment.rgb * 1.16, vec3(0.62, 0.55, 0.44), uPast > 2.5 ? 0.6 : 0.25);
                // the dressing: a lintel slab, a ring of voussoirs, or a frame all round with its sill
                float dress;
                if (uPast < 1.5) dress = box(q - vec2(0.0, h.y + 0.11), vec2(h.x + 0.2, 0.1), aa);
                else {
                  dress = 1.0 - smoothstep(0.15 - px, 0.15 + px, edge);
                  if (uPast > 2.5) dress = max(dress, box(q + vec2(0.0, h.y + 0.17), vec2(h.x + 0.24, 0.055), aa));
                }
                float joint = 1.0;
                if (round && q.y > h.y - h.x) joint = 1.0 - 0.3 * (1.0 - smoothstep(0.03, 0.03 + px * 4.0 + 0.02, abs(fract(atan(q.x, q.y - h.y + h.x) * 2.55) - 0.5)));
                float rim = 1.0 - 0.34 * smoothstep(0.1, 0.15, edge);
                albedo = mix(albedo, stone * joint * (uPast < 1.5 ? 1.0 : rim), dress * open * 0.9);
                // what shuts it: a lattice, boards, or nothing
                float lattice = uPast < 1.5 ? 0.34 : uPast < 2.5 ? 0.72 : 0.36, boards = uPast < 1.5 ? 0.3 : uPast < 2.5 ? 0.1 : 0.34;
                vec3 dark = vec3(0.016, 0.012, 0.0085);
                glass = dark;
                if (roll < lattice) {
                  float pitch = uPast < 1.5 ? 0.15 : 0.115;
                  vec2 at = uPast < 1.5 ? q : vec2(q.x + q.y, q.x - q.y) * 0.7071;
                  vec2 bar = abs(fract(at / pitch) - 0.5);
                  float fine = 1.0 - smoothstep(0.015, 0.06, px);
                  shut = mix(0.52, smoothstep(0.29, 0.36, max(bar.x, bar.y)), fine);
                  // a rail across the middle and the leaf's own frame
                  shut = max(shut, max(1.0 - smoothstep(0.03, 0.03 + px, abs(q.y + h.y * 0.12)), smoothstep(-0.055 - px, -0.055, edge)));
                  glass = mix(dark, pastTimber(), shut);
                } else if (roll < lattice + boards) {
                  shut = 1.0;
                  glass = pastBoards(q, h.y, px);
                  // two leaves with a crack between them
                  glass *= 0.35 + 0.65 * smoothstep(0.008, 0.014 + px, abs(q.x));
                } else if (uPast > 2.5 || (uPast < 1.5 && floor(uv.y) > 0.0 && roll > 0.82)) {
                  // the leaves stand open, flat against the wall
                  float x = abs(q.x) - h.x * 1.5 - 0.16;
                  float leaf = box(vec2(x, q.y), vec2(h.x * 0.5, h.y), aa) * open;
                  float leafShade = box(vec2(x + sign(q.x) * 0.03, q.y + 0.06), vec2(h.x * 0.5, h.y) + 0.03, aa + 0.03) * open;
                  albedo = mix(albedo * (1.0 - 0.34 * leafShade), pastBoards(vec2(x, q.y), h.y, px), leaf);
                }
                f = 0.0;
                g = (1.0 - smoothstep(-px, px, edge)) * open;
                frame = stone * 0.62;
              #endif
              } else `;

/** the street door: boards in a stone opening, q metres from its middle and up from the step */
export const PAST_DOOR = /* glsl */ `
          #ifdef PAST
          if (dk >= 0.0 && vWinSize.y > 0.0) {
            vec2 q = vec2((fract(vFacade.x) - 0.5) * vWin.z, (vFacade.y - pavement(col + 0.5)) * vWin.w - STEP);
            vec2 h = vec2(min(0.56, vWin.z * 0.34), tall * 0.5);
            float px = max(gridPixel.x * vWin.z, gridPixel.y * vWin.w) * 0.75 + 1e-4;
            q.y -= h.y;
            float edge = pastEdge(q, h, uPast > 1.5 && (uPast < 2.5 || hb > 0.55));
            float foot = step(-h.y, q.y) * (1.0 - aerial);
            vec3 stone = mix(vPigment.rgb * 1.16, vec3(0.62, 0.55, 0.44), uPast > 2.5 ? 0.6 : 0.25);
            albedo = mix(albedo, stone * (1.0 - 0.34 * smoothstep(0.12, 0.18, edge)), (1.0 - smoothstep(0.18 - px, 0.18 + px, edge)) * foot);
            vec3 leaf = pastBoards(q, h.y, px) * (0.62 + 0.38 * smoothstep(0.0, 0.1, -edge));
            albedo = mix(albedo, leaf, (1.0 - smoothstep(-px, px, edge)) * foot);
          }
          #endif
`;
