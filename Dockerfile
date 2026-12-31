FROM node:22-bookworm-slim

RUN apt-get update && apt-get install -y --no-install-recommends git \
    && rm -rf /var/lib/apt/lists/* \
    && npm install -g @opencode/cli@2.7.0 \
    && npm cache clean --force \
    && git config --system --add safe.directory /workspace

WORKDIR /workspace

ENTRYPOINT ["opencode"]
