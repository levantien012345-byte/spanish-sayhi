#!/usr/bin/env bash
# One command: build the site and publish out/ to the gh-pages branch of levantien012345-byte/spanish-sayhi
# -> https://levantien012345-byte.github.io/spanish-sayhi/   (needs `gh auth login` on this box; Pages source = gh-pages branch, /)
set -euo pipefail
cd "$(dirname "$0")/.."
REPO=levantien012345-byte/spanish-sayhi
scripts/build-pages.sh
rm -rf .pages-deploy && mkdir .pages-deploy
cp -a out/. .pages-deploy/
cd .pages-deploy
git init -q -b gh-pages
git config user.name "Le Van Tien"; git config user.email "levantien012345-byte@users.noreply.github.com"
git add -A
git commit -qm "Deploy $(date -u +%Y-%m-%dT%H:%MZ)"
git remote add origin "https://github.com/$REPO.git"
git push -f origin gh-pages   # orphan snapshot each time: history stays tiny
echo "Published: https://levantien012345-byte.github.io/spanish-sayhi/"
