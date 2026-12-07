FROM node:24-alpine

# md -> pdf 出力用（puppeteer 同梱の Chrome は alpine(musl) で動かないため、OS の Chromium を使う）
RUN apk add --no-cache chromium font-noto-cjk
ENV PUPPETEER_SKIP_DOWNLOAD=true \
    PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser \
    CHROME_PATH=/usr/bin/chromium-browser

COPY . /app
WORKDIR /app

RUN npm ci
