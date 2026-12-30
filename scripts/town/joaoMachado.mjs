// The end house against Figueira da Foz, not the north range of Terceiros.
// CMC 2021/24 and DGT LO-174361, dossiers/today/rua-joao-machado.
export function joaoMachado(plots) {
  const o = plots[6238];
  if (!o || o.front || o.edge != null || o.cleared || o.seen ||
      JSON.stringify(o.ring) !== '[[-565.8,-649.6],[-562.2,-646],[-555.3,-652.4],[-559.4,-656]]') return;
  const ring = [[-566.2,-649.2],[-562.6,-645.6],[-555.3,-652.4],[-559.4,-656]];
  const roof = {
    slopes:[[.37578,-.39826,36.34127],[-.38004,.4395,41.71789]], groups:[[0,1]],
    caps:[{ring:[[-559.791,-655.297],[-560.248,-654.767],[-559.429,-654.063],[-558.972,-654.593]],
      plane:[0,0,38.36], inferred:true, chimney:true}]
  };
  const measured = {outline:ring, roof, adjoining:[{edge:3,top:38.95,start:0,end:9.6167}]};
  plots[6238] = {...o, ring, edge:0, floors:4, front:{from:2026, storeyWeights:[1.15,1,1,1],
    profile:{eaves:36.29,ridge:38.94,fullDepth:true,measured}}};
}
