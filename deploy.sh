#!/bin/bash

# Build the project
npm run build

# Navigate into the build output directory
cd dist

# Initialize a new git repo
git init
git checkout -b gh-pages

# Add all files
git add -A

# Commit
git commit -m 'deploy'

# Push to gh-pages branch
# Note: You need to have the remote set up in the parent directory or specify it here
# Assuming the remote is 'origin' and the url is passed or inherited
# Since we are in a fresh repo in dist, we need the remote url.
# We'll grab it from the parent repo.

REMOTE_URL=$(git -C .. config --get remote.origin.url)

if [ -z "$REMOTE_URL" ]; then
  echo "Error: No remote URL found in parent directory. Please set up 'origin' remote first."
  exit 1
fi

git remote add origin $REMOTE_URL

echo "Pushing to gh-pages..."
git push -f origin gh-pages

cd -
