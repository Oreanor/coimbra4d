type Network = { saveData?: boolean; effectiveType?: string };

export function limitedNetwork(network?: Network) {
  return !!network?.saveData || ['slow-2g', '2g', '3g'].includes(network?.effectiveType ?? '');
}

/** Prepared geometry trades bytes for processor time. Respect an explicit
 * preference for saving data and skip speculative downloads on slow links. */
export function mapLoading(params: URLSearchParams, release: boolean, network?: Network) {
  const limited = release && limitedNetwork(network);
  const maps = params.get('maps');
  return {
    prepared: release && (maps === '1' || maps !== '0' && !limited),
    preload: params.get('prefetch') !== '0' && !limited,
  };
}
