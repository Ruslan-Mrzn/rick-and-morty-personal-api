import "dotenv/config";

import { createApp } from "@/app";
import { pool } from "@/lib";

const port = process.env.PORT ?? "3000";

const app = createApp();

const server = app.listen(port, () => {
  console.log(`Listening on http://localhost:${port}`);
});

server.on("error", (err) => {
  console.error("Server error:", err);
  process.exit(1);
});

pool.on("error", (error) => {
  console.error("Unexpected error on idle PostgreSQL client:", error);
});

let shuttingDown = false;

function shutdown(exitCode: number) {
  if (shuttingDown) return;
  shuttingDown = true;

  server.close();
  server.closeIdleConnections();

  void pool.end().then(
    () => process.exit(exitCode),
    (error) => {
      console.error("Error closing PostgreSQL pool:", error);
      process.exit(1);
    },
  );

  setTimeout(() => process.exit(1), 10_000).unref();
}

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => shutdown(0));
}
