# Dockerfile for Hetzner MCP Server (valerius21/hetzner-mcp)
# Multi-stage build for optimized production image with proper caching

FROM oven/bun:1-alpine AS base
WORKDIR /usr/src/app

# Install dependencies stage - cached separately for faster rebuilds
FROM base AS install

# Install all dependencies (including dev dependencies for testing)
RUN mkdir -p /temp/dev
COPY package.json bun.lock* /temp/dev/
RUN cd /temp/dev && bun install --frozen-lockfile

# Install production dependencies only
RUN mkdir -p /temp/prod
COPY package.json bun.lock* /temp/prod/
RUN cd /temp/prod && bun install --frozen-lockfile --production

# Prerelease stage - copy dependencies and source code
FROM base AS prerelease
COPY --from=install /temp/dev/node_modules node_modules
COPY . .

# Set production environment
ENV NODE_ENV=production

# Optional: Run tests if they exist
# RUN bun test 2>/dev/null || echo "No tests found"

# Final production image
FROM base AS release

# Copy production dependencies
COPY --from=install /temp/prod/node_modules node_modules

# Copy application files
COPY --from=prerelease /usr/src/app/src ./src
COPY --from=prerelease /usr/src/app/package.json .
COPY --from=prerelease /usr/src/app/tsconfig.json* .

# Set environment variables
ENV NODE_ENV=production
ENV TRANSPORT_MODE=stdio
ENV MCP_PORT=3000
ENV MCP_HOST=0.0.0.0

# Expose port for SSE transport mode (not used in stdio mode)
EXPOSE 3000

# Run as non-root user for security
USER bun

# Start the MCP server
ENTRYPOINT ["bun", "run", "start"]
