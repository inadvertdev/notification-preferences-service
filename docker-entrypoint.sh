#!/bin/sh

echo "⏳ Waiting for PostgreSQL to be ready..."
while ! nc -z postgres 5432; do
  sleep 1
done
echo "✅ PostgreSQL is up and running!"

echo "🚀 Running database migrations..."
npx prisma migrate deploy

echo "🌱 Seeding default preferences and global policies..."
npx prisma db seed

echo "🏁 Starting the application..."
exec "$@"
