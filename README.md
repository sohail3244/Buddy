# Buddy

## Seed Indian states and cities

From the `backend` directory, sync the Prisma schema and seed the CountriesNow
data into the database:

```sh
npm run db:push
npm run db:seed:locations
```

The public location endpoints are `GET /api/locations/states` and
`GET /api/locations/cities?state=<state-name>`.