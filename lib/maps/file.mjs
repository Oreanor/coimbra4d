/** Where a prepared map file is served. It is Brotli, and next.config.ts says so to the browser, which unpacks it by itself.
 * @param {string} id */
export const mapFile = id => '/maps/' + id + '.br';
