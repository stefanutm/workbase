FROM node:22-alpine
WORKDIR /app
RUN apk add --no-cache openssl
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG DATABASE_URL="mysql://workbase:build@localhost:3306/workbase"
ARG BETTER_AUTH_SECRET="workbase-build-only-secret-please-override-at-runtime"
ENV NEXT_TELEMETRY_DISABLED=1
RUN DATABASE_URL="$DATABASE_URL" npx prisma generate
RUN DATABASE_URL="$DATABASE_URL" BETTER_AUTH_SECRET="$BETTER_AUTH_SECRET" npm run build
EXPOSE 3000
CMD ["sh","-c","npx prisma migrate deploy && npm run start"]
