// Plays the video whose https address follows "#": /#https://example.com/video.mp4
// A private GitHub file needs a token, typed on the page or set once with /#token=<token>&<address>.
const KEY = 'github-token';
const TYPES = { mp4: 'video/mp4', webm: 'video/webm' };
const $ = (id) => document.getElementById(id);
const video = $('video');
let current = 0;
let blobUrl;

/** Saves a token that came in the address, and takes it out of the address bar and the history entry. */
function takeToken() {
  const found = /^#token=(\w+)(?:&(.*))?$/.exec(location.hash);
  if (!found) return;
  localStorage.setItem(KEY, found[1]);
  history.replaceState(null, '', `${location.pathname}#${found[2] ?? ''}`);
}

/** The https address after "#", or null. A GitHub file page becomes the address of the file itself. */
function parse(hash) {
  try {
    const url = new URL(hash.slice(1));
    if (url.protocol !== 'https:') return null;
    if (url.hostname === 'github.com') url.pathname = url.pathname.replace(/^(\/[^/]+\/[^/]+)\/blob\//, '$1/raw/');
    return url;
  } catch {
    return null;
  }
}

/** The API address and the type of a GitHub file, or null for any other address. */
function githubFile(url) {
  const found = /^\/([^/]+)\/([^/]+)\/raw\/([^/]+)\/(.+\.(mp4|webm))$/i.exec(url.pathname);
  if (url.origin !== 'https://github.com' || !found) return null;
  const [, owner, repo, ref, path, extension] = found;
  return { api: `https://api.github.com/repos/${owner}/${repo}/contents/${path}?ref=${ref}`, type: TYPES[extension.toLowerCase()] };
}

function show(status, ask = false) {
  $('status').textContent = status;
  $('ask').hidden = !ask;
  $('forget').hidden = !localStorage.getItem(KEY);
}

function start(src) {
  video.src = src;
  video.hidden = false;
  show('');
  video.play().catch(() => {}); // the browser may block autoplay; the controls still work
}

async function playPrivate(file, token, mine) {
  show('Loading…');
  try {
    const answer = await fetch(file.api, {
      headers: { Accept: 'application/vnd.github.raw', Authorization: `Bearer ${token}` },
    });
    const bytes = answer.ok ? await answer.arrayBuffer() : null;
    if (mine !== current) return;
    if (answer.status === 401) localStorage.removeItem(KEY);
    if (answer.status === 401) return show('GitHub refused the token. It may have expired.', true);
    if (!bytes) return show(`${answer.status}: this video does not exist, or the token cannot read it.`, true);
    blobUrl = URL.createObjectURL(new Blob([bytes], { type: file.type }));
    start(blobUrl);
  } catch {
    if (mine === current) show('Could not reach GitHub. Reload to try again.');
  }
}

function play() {
  takeToken();
  const mine = ++current;
  const url = parse(location.hash);
  video.hidden = true;
  video.removeAttribute('src');
  if (blobUrl) URL.revokeObjectURL(blobUrl);
  blobUrl = undefined;
  $('source').hidden = !url;
  $('title').textContent = url ? url.pathname.split('/').at(-1) : 'Video player';
  if (!url) return show('Add an https link to a video after # in the address.');
  $('source').href = url.href;
  const file = githubFile(url);
  const token = localStorage.getItem(KEY);
  if (file && token) playPrivate(file, token, mine);
  else start(url.href);
}

video.addEventListener('error', () => {
  if (!video.hasAttribute('src')) return;
  video.hidden = true;
  const url = parse(location.hash);
  show('404: this video does not exist, is private, or cannot be played here.', Boolean(url && githubFile(url)));
});
$('ask').addEventListener('submit', (event) => {
  event.preventDefault();
  localStorage.setItem(KEY, $('token').value.trim());
  $('token').value = '';
  play();
});
$('forget').addEventListener('click', () => {
  localStorage.removeItem(KEY);
  play();
});
addEventListener('hashchange', play);
play();
