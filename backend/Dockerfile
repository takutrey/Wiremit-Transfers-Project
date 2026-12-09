FROM node:20-alpine

WORKDIR /app
RUN addgroup -S wiremit && adduser -S wiremit -G wiremit
COPY package*.json ./
RUN npm ci --omit=dev
COPY --chown=wiremit:wiremit . .
USER wiremit
EXPOSE 5000
CMD ["node", "index.js"]
