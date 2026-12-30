import { PbfWriter } from 'pbf';

// Small Mapbox vector tiles for the worker. The public Coimbra tiles deliberately
// leave out buildings, which the viewer loads separately for each year.
export const box = (x, y, width, depth) => [
  [x, y],
  [x + width, y],
  [x + width, y + depth],
  [x, y + depth],
];
export const area = (props, ...paths) => ({ type: 3, props, paths });
export const line = (props, ...points) => ({ type: 2, props, paths: [points] });
export const point = (props, x, y) => ({ type: 1, props, paths: [[[x, y]]] });

function geometry({ type, paths }) {
  const commands = [];
  let x = 0,
    y = 0;
  const delta = (n) => (n << 1) ^ (n >> 31);
  for (const path of paths) {
    commands.push(9); // MoveTo
    for (const [i, [a, b]] of path.entries()) {
      if (i === 1) commands.push(((path.length - 1) << 3) | 2); // LineTo
      commands.push(delta(a - x), delta(b - y));
      x = a;
      y = b;
    }
    if (type === 3) commands.push(15); // ClosePath
  }
  return commands;
}

export function vectorTile(layers) {
  const writer = new PbfWriter();
  for (const [name, features] of Object.entries(layers)) {
    writer.writeMessage(
      3,
      (_, layer) => {
        layer.writeStringField(1, name);
        layer.writeVarintField(5, 4096);
        layer.writeVarintField(15, 2);
        const tags = [];
        features.forEach((feature, i) =>
          layer.writeMessage(
            2,
            (_, f) => {
              const ids = Object.entries(feature.props).flatMap((tag) => {
                const index = tags.push(tag) - 1;
                return [index, index];
              });
              f.writeVarintField(1, i + 1);
              f.writePackedVarint(2, ids);
              f.writeVarintField(3, feature.type);
              f.writePackedVarint(4, geometry(feature));
            },
            null,
          ),
        );
        for (const [key, value] of tags) {
          layer.writeStringField(3, key);
          layer.writeMessage(4, (_, v) => v.writeStringField(1, String(value)), null);
        }
      },
      null,
    );
  }
  return writer.finish().slice().buffer;
}

export function riverBlock() {
  const row = Array.from({ length: 16 }, (_, i) =>
    area({ render_height: 7 + (i % 7) * 3, building: 'yes' }, box(350 + 57 * i, 917, 49, 66)),
  );
  return vectorTile({
    water: [area({ class: 'river' }, box(1900, 0, 300, 4096))],
    waterway: [line({ class: 'stream' }, [900, 0], [1010, 200], [1900, 670])],
    landuse: [
      area({ class: 'residential' }, box(150, 700, 1400, 1300)),
      area({ class: 'industrial' }, box(2600, 2700, 950, 950)),
    ],
    landcover: [area({ class: 'wood' }, box(700, 2600, 550, 690))],
    transportation: [
      line({ class: 'primary' }, [0, 1024], [850, 1024], [1420, 1024], [1800, 1024]),
      line({ class: 'primary', brunnel: 'bridge' }, [1800, 1024], [2300, 1024]),
      line({ class: 'primary' }, [2300, 1024], [3000, 1024], [4096, 880]),
      line({ class: 'secondary' }, [1420, 0], [1420, 1024], [1420, 2100], [1150, 2480]),
      line({ class: 'minor' }, [850, 1024], [850, 1450], [850, 2100], [1420, 2100]),
      line({ class: 'minor' }, [300, 1450], [850, 1450], [1420, 1450]),
      line({ class: 'rail', subclass: 'rail' }, [2500, 0], [2500, 1700], [2570, 4096]),
      line({ class: 'path', subclass: 'footway' }, [1420, 2100], [1570, 2300], [1800, 2330]),
      line({ class: 'path', subclass: 'footway', brunnel: 'bridge' }, [1800, 2330], [2300, 2330]),
      line({ class: 'path', subclass: 'steps' }, [2300, 2330], [2410, 2390]),
      area({ class: 'path', subclass: 'pedestrian' }, box(1000, 1500, 260, 100)),
    ],
    building: [
      ...row,
      area({ render_height: 16 }, box(345, 1200, 190, 210), box(400, 1260, 80, 95).reverse()),
      area({ render_height: 13, render_min_height: 6 }, box(640, 1650, 110, 75)),
      area({ render_height: 10, building: 'warehouse' }, box(2700, 2800, 230, 150)),
      area({ render_height: 78, hide_3d: true }, box(3350, 2300, 100, 100)),
    ],
    poi: [point({ class: 'bus_stop', name: 'West' }, 480, 1024), point({ class: 'fountain' }, 1100, 1550)],
  });
}
