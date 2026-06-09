# 1. Build Stage (Frontend)
FROM node:20-alpine AS build

WORKDIR /app

# Install dependencies and build
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# 2. Production Stage (Node Server)
FROM node:20-alpine

WORKDIR /app

# Create necessary directories
RUN mkdir -p /app/data

# Copy backend server script and package.json
COPY server/server.js ./server.js
COPY package*.json ./

# Install only production backend dependencies
# Since we didn't add express/cors to dependencies explicitly in the first step due to errors,
# we'll install them here to ensure they exist.
RUN npm install express cors --production

# Copy built frontend static files
COPY --from=build /app/dist ./dist

# Expose the server port
EXPOSE 5054
ENV PORT=5054
ENV DATA_DIR=/app/data

# Start the backend server
CMD ["node", "server.js"]
