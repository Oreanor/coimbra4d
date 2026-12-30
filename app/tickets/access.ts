export function authorized(req: Request) {
  return Boolean(
    process.env.TICKET_PASSWORD &&
    process.env.TICKET_SESSION &&
    req.headers
      .get('cookie')
      ?.split(/;\s*/)
      .includes('tickets=' + process.env.TICKET_SESSION),
  );
}
