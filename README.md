# anyurl.github.io

Plays an `.mp4` or `.webm` file that is stored in a private GitHub repository.

Put the file's GitHub link after `#`:

```
https://anyurl.github.io/#https://github.com/<owner>/<repo>/blob/<branch>/<path>/video.mp4
```

The page asks once for a GitHub token. Use a fine-grained token that can only read the contents of that repository, with an expiry date. The token stays in the browser's local storage and is sent only to `api.github.com`. The part of the address after `#` is not sent to the server that hosts this page.

A branch name with a slash does not work. Use a commit hash in the link for that case.
