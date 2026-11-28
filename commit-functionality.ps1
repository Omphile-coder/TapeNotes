# Review the functionality commits from the TapeNotes folder.
$ErrorActionPreference = 'Stop'

if ((git branch --show-current) -ne 'feature/functionality') {
  throw 'Switch to feature/functionality before committing.'
}
if (-not (git config user.name) -or -not (git config user.email)) {
  throw 'Set your Git name and GitHub-linked email before committing.'
}

# Show the commit sequence and verify that it contains at least 21 commits.
$commits = @(git rev-list main..feature/functionality)
if ($commits.Count -lt 21) {
  throw "Expected at least 21 functionality commits. Found $($commits.Count)."
}
git log --reverse --format='%h %s' main..feature/functionality
git log --format=fuller main..feature/functionality
