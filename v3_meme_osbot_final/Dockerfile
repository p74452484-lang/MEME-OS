FROM node:18-bullseye-slim

# Create app directory and copy v2 meme app
WORKDIR /usr/src/app

# Copy package files and install only for the app in v2 meme
COPY ["v2 meme/package.json", "v2 meme/package-lock.json", "./v2_meme_pkg/"]
WORKDIR /usr/src/app/v2_meme_pkg
RUN npm ci --production || npm install --production

# Copy application source
WORKDIR /usr/src/app
COPY ./v2\ meme/ ./app/
WORKDIR /usr/src/app/app

ENV NODE_ENV=production
EXPOSE 3000

CMD ["node", "index.js"]
