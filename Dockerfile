FROM node:24.22.2-bookworm-slim AS build
WORKDIR /app
RUN npm install -g pnpm@11.24.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
ARG NEXT_PUBLIC_SERVER_URL=https://oculos.rscoder.com
ENV NEXT_PUBLIC_SERVER_URL=$NEXT_PUBLIC_SERVER_URL NEXT_TELEMETRY_DISABLED=1
RUN PAYLOAD_SECRET=build-only-not-a-runtime-secret pnpm build

FROM node:24.22.2-bookworm-slim AS runtime
WORKDIR /app
RUN npm install -g pnpm@11.24.0
COPY --from=build --chown=node:node /app /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1
USER node
EXPOSE 3000
CMD ["pnpm", "start", "--hostname", "0.0.0.0"]
