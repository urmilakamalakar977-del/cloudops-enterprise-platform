FROM node:22-alpine

WORKDIR /app
COPY package.json server.js ./
RUN addgroup -S appgroup && adduser -S appuser -G appgroup
USER appuser

EXPOSE 4001
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://127.0.0.1:4001/health || exit 1
CMD ["node", "server.js"]
