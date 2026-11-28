# Run this from the TapeNotes folder after reviewing the functionality changes.
$ErrorActionPreference = 'Stop'

if ((git branch --show-current) -ne 'feature/functionality') {
  throw 'Switch to feature/functionality before committing.'
}
if (-not (git config user.name) -or -not (git config user.email)) {
  throw 'Set your Git name and GitHub-linked email before committing.'
}

# Stage only the app and its dependency/configuration files.
git add App.tsx app.json package.json package-lock.json eslint.config.js commit-functionality.ps1
git commit -m "Build persistent voice note functionality"
git log -1 --format=fuller
