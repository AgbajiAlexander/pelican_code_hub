# Pelican Kids Code

This project is adapted for Vercel deployment.

## Deploy

1. Push this repository to GitHub.
2. Import it in Vercel.
3. Set the project root to the repository root.
4. Add these environment variables:
   - `JWT_SECRET`
   - `MONGODB_URI` (recommended for production)
   - `NODE_ENV=production`

## Notes

- The app uses Express and serves the existing HTML pages and API routes.
- For production, a real database such as MongoDB Atlas is strongly recommended.
- The local JSON file storage is not suitable for Vercel's ephemeral filesystem.
