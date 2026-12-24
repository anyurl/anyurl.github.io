# anyurl.github.io

Plays the video whose address follows `#`:

```
https://anyurl.github.io/#https://example.com/video.mp4
```

A public GitHub file link (`/blob/` or `/raw/`) plays as it is. For a private repository the page asks once for a GitHub token. Use a fine-grained token that can only read the contents of that repository, with an expiry date. The token stays in the browser's local storage and is sent only to `api.github.com`.

The address can also set the token:

```
https://anyurl.github.io/#token=<token>&https://github.com/<owner>/<repo>/blob/<branch>/<path>/video.mp4
```

The page saves the token and removes it from the address bar. The browser does not send the part after `#` to the server that hosts this page. A link with a token gives its access to every person who has the link, so do not post one.

A branch name with a slash does not work with a token. Use a commit hash in the link for that case.
