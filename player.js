// Plays a video from a private GitHub repository: /#https://github.com/<owner>/<repo>/blob/<ref>/<path>.mp4
// The address sits after "#", so the browser never sends it to the host of this page.
const KEY = 'github-token';
const TYPES = { mp4: 'video/mp4', webm: 'video/webm' };
const $ = (id) => document.getElementById(id);
let loading = 0;
let blobUrl;

/** The parts of a GitHub file address, or null for any other address. */
function parse(hash) {
  try {
    const url = new URL(decodeURIComponent(hash.replace(/^#/, '')));
    if (url.origin !== 'https://github.com') return null;
    const [, owner, repo, kind, ref, ...path] = url.pathname.split('/').map(decodeURIComponent);
    const type = TYPES[path.at(-1)?.split('.').pop().toLowerCase()];
    const safe = [owner, repo, ref, ...path].every((part) => part && part !== '.' && part !== '..');
    if (!safe || !type || !['blob', 'raw'].includes(kind)) return null;
    return { owner, repo, ref, path, type, page: url.origin + url.pathname };
  } catch {
    return null;
  }
}

function show({ status = '', ask = false }) {
  $('status').textContent = status;
  $('ask').hidden = !ask;
  $('forget').hidden = !localStorage.getItem(KEY);
}

async function play() {
  const mine = ++loading;
  $('video').hidden = true;
  $('video').removeAttribute('src');
  if (blobUrl) URL.revokeObjectURL(blobUrl);
  blobUrl = undefined;
  const file = parse(location.hash);
  $('links').hidden = !file;
  if (!file) return show({ status: 'Add a GitHub link to an .mp4 or .webm file after # in the address.' });
  $('title').textContent = file.path.at(-2) ?? file.path.at(-1);
  $('source').href = file.page;
  const token = localStorage.getItem(KEY);
  if (!token) return show({ status: 'This video needs a GitHub token.', ask: true });
  show({ status: 'Loading…' });
  const path = [file.owner, file.repo, 'contents', ...file.path].map(encodeURIComponent).join('/');
  try {
    const answer = await fetch(`https://api.github.com/repos/${path}?ref=${encodeURIComponent(file.ref)}`, {
      headers: { Accept: 'application/vnd.github.raw', Authorization: `Bearer ${token}` },
    });
    if (mine !== loading) return;
    if (answer.status === 401) {
      localStorage.removeItem(KEY);
      return show({ status: 'GitHub refused the token. It may have expired.', ask: true });
    }
    if (!answer.ok) {
      return show({ status: `GitHub answered ${answer.status}. The file does not exist, or the token cannot read this repository.`, ask: true });
    }
    const bytes = await answer.arrayBuffer();
    if (mine !== loading) return;
    blobUrl = URL.createObjectURL(new Blob([bytes], { type: file.type }));
    $('video').src = blobUrl;
    $('video').hidden = false;
    show({});
    $('video').play().catch(() => {}); // the browser may block autoplay; the controls still work
  } catch {
    if (mine === loading) show({ status: 'Could not reach GitHub. Reload to try again.' });
  }
}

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
