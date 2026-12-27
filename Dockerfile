# Next.js standalone build for self-hosting on Dokploy. Requires output:'standalone' in next.config.
# Serves on :3000. Does not affect Vercel.

FROM node:22-alpine AS deps
WORKDIR /app
COPY package.json package-lock.json* pnpm-lock.yaml* yarn.lock* ./
RUN if [ -f pnpm-lock.yaml ]; then corepack enable && pnpm install --frozen-lockfile; \
    elif [ -f yarn.lock ]; then corepack enable && yarn install --frozen-lockfile; \
    else npm ci || npm install; fi

FROM node:22-alpine AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:22-alpine AS run
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
COPY --from=build --chown=node:node /app/public ./public
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
# Enquiries. Mount a named volume here: a new one takes this folder's owner.
# Without the volume the forms refuse to save, rather than lose enquiries at the next release.
ENV CONTACT_DATA_DIR=/data/contact
RUN mkdir -p /data/contact && chown node:node /data/contact && chmod 700 /data/contact
USER node
EXPOSE 3000
CMD ["node", "server.js"]
