// Escadas do Liceu, DGT LO-175360 and CMC 2021/24. See dossiers/today/escadas-do-liceu.
// The measured rings start at the street corner. Roof ordinates are relative to that corner.
function fit(plots,no,edge,outline,floors,eaves,ridge,slopes,groups) {
  const o=plots[no];
  if (!o || o.sure || o.front || o.seen || o.cleared ||
      JSON.stringify([...o.ring.slice(edge),...o.ring.slice(0,edge)])!==JSON.stringify(outline)) return;
  const measured={outline,roof:{slopes,groups}};
  plots[no]={...o,edge,floors,front:{from:2026,profile:{eaves,ridge,measured}}};
}

export function liceuRoofs(plots) {
  // The north-east slope steepens towards the ridge.
  fit(plots,3632,5,[[318.9,136.6],[310.3,144.8],[317.6,152.1],[325.3,143.9],[321.7,140.7],[322.6,139.8]],
    2,92.72,94.98,[[-.1859,.1708,92.872],[-.2735,.2572,92.273],[.191,-.192,96.942]],[[0,2],[1,2]]);
  fit(plots,4374,3,[[327.1,129.3],[319.4,136.1],[325.3,142.5],[333.1,135.7]],
    2,90.47,93.29,[[.4203,.4642,90.764],[-.4017,-.4465,95.752],[.5639,-.5629,99.557]],[[0,1,2]]);
  fit(plots,8430,0,[[326.7,144.8],[331.2,141.2],[329.9,139.3],[325.3,143.4]],
    1,83.91,84.6,[[.1674,.2221,84.6]],[[0]]);
}
