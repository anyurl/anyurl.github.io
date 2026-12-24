# anyurl.github.io

Plays the video whose address follows `#`:

```
https://anyurl.github.io/#https://example.com/video.mp4
```

A GitHub file link (`/blob/` or `/raw/`) works when the repository is public. The page has no sign-in, so a video in a private repository shows a 404 message to everyone, even to a person who is signed in to GitHub.

The browser does not send the part after `#` to the server that hosts this page.
