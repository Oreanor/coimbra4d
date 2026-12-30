import sharp from 'sharp';
import { nearTiles } from '../../lib/cityGrid.ts';
import { reliefOf } from '../../lib/town/relief.ts';
import { buildWorldTile } from '../../src/world3d/tiles/worldTile.ts';
import { decodeTerrarium, padDem } from '../../src/world3d/tiles/dem.ts';
import { levelGround } from '../../src/world3d/tiles/levelGround.ts';
import { bareGround } from '../../src/world3d/tiles/bareGround.ts';
import { assembleBuildings } from '../../src/world3d/tiles/buildingAssembly.ts';
import { assets, signature } from './inputs.mjs';
import { CITY } from '../../cities/active.ts';

const around = [[0,0],[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]];
const pathOf = (path, {x,y,z}) => assets + path.replace('{z}', z).replace('{x}', x).replace('{y}', y);

// Mirrors world.worker for Coimbra's fixed lite tiles. All buildings are in
// town.json.gz, never in the vector tiles of the land.
export async function landscape(snapshot, grid, io) {
  const { previous, keep, read, write, source, graph } = io;
  const version = graph('scripts/maps/land.mjs');
  const decoded = new Map(), land = {}, tiles = [], heights = {};
  async function decode({ vector, png, tile: { z,x,y } }) {
    if (!decoded.has(png)) {
      const file = source(vector), buffer = file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength);
      const { data, info } = await sharp(source(png)).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
      if (info.width !== 256 || info.height !== 256 || info.channels !== 4) throw new Error('Invalid DEM ' + png);
      decoded.set(png, { buffer, dem: levelGround(decodeTerrarium(data), z, x, y) });
    }
    return decoded.get(png);
  }
  let rebuilt = 0;
  const old = previous.relief && keep(previous.relief) ? read(previous.relief) : null;
  for (const { tile } of nearTiles()) {
    const { z,x,y } = tile, key = [x,y].join('/');
    const area = around.map(([dx,dy]) => {
      const near = { z, x: x + dx, y: y + dy };
      const vector = pathOf(snapshot.tiles, near), png = pathOf(snapshot.dem, near);
      return { dx, dy, tile: near, vector, png, files: [io.digest(vector), io.digest(png)] };
    });
    const input = signature([version, grid, z, key, area.map(a => a.files)]);
    const before = previous.land?.[key], saved = old?.tiles.find(t => t.x === x && t.y === y);
    let sample;
    if (before?.input === input && saved && keep(before.file)) {
      land[key] = before;
      sample = saved;
    } else {
      const sources = [];
      for (const a of area) sources.push({ dx: a.dx, dy: a.dy, ...await decode(a) });
      const [{ buffer }, ...neighbours] = sources;
      const needed = [], buildingAssemblies = assembleBuildings([{ tile, buffer }], tile, needed);
      if (needed.length || buildingAssemblies.size) throw new Error('Unexpected buildings in ' + area[0].vector);
      const bare = bareGround(sources, z,x,y);
      if (bare) sources.forEach((s,i) => { s.dem = bare[i]; });
      const [base,w,e,n,s,nw,ne,sw,se] = sources.map(a => a.dem);
      const dem = padDem(base, { w,e,n,s,nw,ne,sw,se });
      const data = buildWorldTile(buffer.slice(0), tile, { chunks: 4, inset: 0, grid, lite: true, region: CITY.region, dem, neighbours, buildingAssemblies });
      data.buildings.stats.decodeMs = 0; // the worker's stopwatch is not part of the landscape
      sample = reliefOf([{ tile, data }], grid)?.tiles[0];
      if (!sample) throw new Error('Unsupported terrain in ' + key);
      // The fixed tile already has its final ground grids. Only tile construction
      // needs the padded source DEM, including samples from all eight neighbours.
      land[key] = { input, file: write({ ...data, dem: null, bakedElevation: true }) };
      rebuilt++;
    }
    tiles.push(sample);
    heights[key] = signature([grid, io.bytesOf(sample.heights), sample.waters]);
  }
  const relief = { grid, tiles };
  return { land, relief, heights, file: rebuilt || !old ? write(relief) : previous.relief, rebuilt };
}
