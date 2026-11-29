# Revora

Revora is a university revision workspace built with Next.js. Use Node.js 22.x and npm. Run `npm ci` and `npm run dev` for local development. With no database URL configured, the app uses the SQLite database under .revora on persistent local disk.

## Deploy on Vercel

Import this repository into Vercel using the Next.js preset and the repository root. Use Node.js 22.x and the default Next.js build and output settings.

Set TURSO_DATABASE_URL to your hosted libSQL database URL and TURSO_AUTH_TOKEN to its write-capable token. The app initializes its tables on first database access. Use a separate database and token for Preview deployments so test users and exams stay separate from Production. Local accounts are stored only in the local database.

For AI study help, add OPENROUTER_API_KEY as a server environment variable. OPENROUTER_MODEL optionally overrides the DeepSeek model. Redeploy after changing environment variables.

After deployment, open the guest dashboard, create a test account, select a college and course, start a practice session, and reload to verify persistence.
