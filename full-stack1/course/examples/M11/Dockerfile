FROM node:24-bookworm-slim
WORKDIR /app
ENV NODE_ENV=production HOST=0.0.0.0 PORT=4211
COPY package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts
COPY ops-app.mjs fixture-db.mjs ./
COPY releases ./releases
USER node
EXPOSE 4211
CMD ["node", "ops-app.mjs"]
