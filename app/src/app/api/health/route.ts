// For the Docker health check and uptime monitors. It doesn't call Django, so
// a backend outage doesn't get this server restarted.
export function GET() {
  return Response.json({ status: "ok" });
}
