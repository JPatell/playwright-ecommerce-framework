# Playwright E-Commerce Framework Makefile
# Convenience commands for common tasks

.PHONY: help install test test-smoke test-regression test-visual test-api test-ui test-debug report clean docker-test docker-smoke docker-report

# Default target
help:
	@echo "Available commands:"
	@echo ""
	@echo "  Setup:"
	@echo "    make install        - Install dependencies and browsers"
	@echo ""
	@echo "  Testing:"
	@echo "    make test           - Run all tests"
	@echo "    make test-smoke     - Run smoke tests only"
	@echo "    make test-regression - Run regression tests"
	@echo "    make test-visual    - Run visual regression tests"
	@echo "    make test-api       - Run API tests"
	@echo "    make test-ui        - Run with Playwright UI mode"
	@echo "    make test-debug     - Run in debug mode"
	@echo "    make test-headed    - Run with visible browser"
	@echo ""
	@echo "  Browsers:"
	@echo "    make test-chrome    - Run on Chrome only"
	@echo "    make test-firefox   - Run on Firefox only"
	@echo "    make test-safari    - Run on Safari only"
	@echo ""
	@echo "  Reports:"
	@echo "    make report         - Open Playwright HTML report"
	@echo "    make report-allure  - Generate and open Allure report"
	@echo ""
	@echo "  Docker:"
	@echo "    make docker-test    - Run all tests in Docker"
	@echo "    make docker-smoke   - Run smoke tests in Docker"
	@echo "    make docker-report  - Start report server"
	@echo ""
	@echo "  Cleanup:"
	@echo "    make clean          - Remove test artifacts"
	@echo "    make clean-all      - Remove all generated files"

# Setup
install:
	npm ci
	npx playwright install --with-deps

# Testing
test:
	npx playwright test

test-smoke:
	npx playwright test --grep @smoke

test-regression:
	npx playwright test --grep @regression

test-visual:
	npx playwright test tests/visual/

test-api:
	npx playwright test tests/api/

test-ui:
	npx playwright test --ui

test-debug:
	npx playwright test --debug

test-headed:
	npx playwright test --headed

# Browser-specific
test-chrome:
	npx playwright test --project=chromium

test-firefox:
	npx playwright test --project=firefox

test-safari:
	npx playwright test --project=webkit

# Reports
report:
	npx playwright show-report

report-allure:
	npx allure generate allure-results --clean -o allure-report
	npx allure open allure-report

# Docker
docker-test:
	docker-compose up test-all

docker-smoke:
	docker-compose up test-smoke

docker-report:
	docker-compose up report-server

docker-clean:
	docker-compose down --remove-orphans
	docker system prune -f

# Cleanup
clean:
	rm -rf test-results playwright-report allure-results allure-report

clean-all: clean
	rm -rf node_modules playwright/.auth/*.json

# Development helpers
lint:
	npx eslint src tests --ext .js

lint-fix:
	npx eslint src tests --ext .js --fix

update-snapshots:
	npx playwright test tests/visual/ --update-snapshots
