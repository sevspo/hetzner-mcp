.PHONY: help build up down restart logs shell test clean rebuild

# Default target
help:
	@echo "Hetzner MCP Server - Docker Management"
	@echo ""
	@echo "Available commands:"
	@echo "  make build     - Build the Docker image"
	@echo "  make up        - Start the container"
	@echo "  make down      - Stop and remove the container"
	@echo "  make restart   - Restart the container"
	@echo "  make logs      - View container logs (follow mode)"
	@echo "  make shell     - Open a shell in the container"
	@echo "  make test      - Run tests in the container"
	@echo "  make clean     - Remove container, image, and volumes"
	@echo "  make rebuild   - Clean rebuild (no cache)"
	@echo "  make health    - Check container health status"
	@echo "  make env       - Show environment variables"

# Build the Docker image
build:
	docker compose build

# Start the container
up:
	docker compose up -d

# Stop and remove the container
down:
	docker compose down

# Restart the container
restart:
	docker compose restart

# View logs
logs:
	docker compose logs -f

# Open a shell in the running container
shell:
	docker compose exec hetzner-mcp sh

# Run tests
test:
	docker compose exec hetzner-mcp bun test

# Clean up everything
clean:
	docker compose down -v
	docker image rm hetzner-mcp:latest 2>/dev/null || true

# Rebuild without cache
rebuild:
	docker compose build --no-cache
	docker compose up -d

# Check health status
health:
	docker compose ps
	@echo ""
	@echo "Detailed health info:"
	@docker inspect hetzner-mcp-server 2>/dev/null | grep -A 10 '"Health"' || echo "Container not running"

# Show environment variables
env:
	@docker compose exec hetzner-mcp env | grep -E '(HETZNER|TRANSPORT|MCP_|NODE_ENV)' | sort || echo "Container not running"
