#!/bin/bash

set -e

BRANCH="SEOBugsFixed"
SCRIPT_PATH="${BASH_SOURCE[0]}"

if [ "${1:-}" != "--after-reset" ]; then
  echo "Fetching latest code from $BRANCH..."
  git fetch origin

  echo "Checking out $BRANCH..."
  git checkout "$BRANCH"

  echo "Resetting to origin/$BRANCH..."
  git reset --hard "origin/$BRANCH"

  echo "Cleaning untracked files..."
  # Keep important runtime files/folders
  git clean -fd \
    -e deploy.sh \
    -e .env \
    -e server/.env \
    -e uploads \
    -e dist/public/googlee3753bcddcf603d2.html

  # The current shell may still have the pre-reset script buffered. Restart
  # from the updated file so the deployment always runs the fetched steps.
  if [[ "${BASH_SOURCE[0]}" != "$0" ]]; then
    bash "$SCRIPT_PATH" --after-reset
    return $?
  fi
  exec bash "$SCRIPT_PATH" --after-reset
fi

echo "Installing root dependencies..."
pnpm install --frozen-lockfile

echo "Installing server dependencies..."
pnpm --dir server install --frozen-lockfile

echo "Migrate new tables"
echo "Prepare Yalda gift and validity data"
pnpm --dir server db:migrate:yalda-timezone-gift
pnpm db:push
pnpm --dir server db:migrate:yalda-timezone-gift
echo "Update Yalda coupon offer constraints"
pnpm --dir server db:migrate:yalda-offer-types
echo "Add Amazon and Shopino24 coupon marketplaces"
pnpm --dir server db:migrate:yalda-coupon-marketplace
echo "Reset Yalda coupons to the current weight policy"
pnpm --dir server db:migrate:yalda-coupon-policy-v2
echo "Reset Yalda coupons and restore the current Amazon and Shopino24 pool"
pnpm --dir server db:migrate:yalda-coupon-pool-v3
echo "Building project..."
pnpm build

echo "Restarting PM2..."
pm2 restart rayhana --update-env || \
pm2 start pnpm --name rayhana -- run start

echo "Deployment completed successfully 🚀"
