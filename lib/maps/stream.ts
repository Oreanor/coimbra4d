/** A server may already have removed gzip. Peek across chunk boundaries,
 * then let decompression proceed while the rest of the map is in flight. */
export async function mapBytes(response: Response, label: string) {
  if (!response.ok || !response.body) throw new Error(`${label}: ${response.status}`);
  const reader = response.body.getReader();
  const head: Uint8Array<ArrayBuffer>[] = [];
  let length = 0;
  while (length < 2) {
    const { value, done } = await reader.read();
    if (done) return head[0] ?? new Uint8Array(0);
    if (value.length) {
      head.push(value);
      length += value.length;
    }
  }
  const gzip = head[0][0] === 31 && (head[0][1] ?? head[1][0]) === 139;
  const body = new ReadableStream<Uint8Array<ArrayBuffer>>({
    start(controller) {
      for (const chunk of head) controller.enqueue(chunk);
    },
    async pull(controller) {
      const { value, done } = await reader.read();
      if (done) controller.close();
      else controller.enqueue(value);
    },
    cancel(reason) { return reader.cancel(reason); },
  });
  const stream = gzip ? body.pipeThrough(new DecompressionStream('gzip')) : body;
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
