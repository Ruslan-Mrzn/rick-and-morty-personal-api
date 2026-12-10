import { createApp } from "@/app";

const app = createApp();
const port = Number(process.env.PORT ?? 3000);

const server = app.listen(port, () => {
  console.log(`Listening on http://localhost:${port}`);
});

server.on("error", (err) => {
  console.error("Server error:", err);
  process.exit(1);
});
