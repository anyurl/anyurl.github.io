// Plays the video whose https address follows "#": /#https://example.com/video.mp4
const $ = (id) => document.getElementById(id);
const video = $('video');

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

function play() {
  const url = parse(location.hash);
  video.hidden = !url;
  $('source').hidden = !url;
  $('status').textContent = url ? '' : 'Add an https link to a video after # in the address.';
  $('title').textContent = url ? url.pathname.split('/').at(-1) : 'Video player';
  if (!url) return video.removeAttribute('src');
  $('source').href = url.href;
  video.src = url.href;
  video.play().catch(() => {}); // the browser may block autoplay; the controls still work
}

video.addEventListener('error', () => {
  if (!video.hasAttribute('src')) return;
  video.hidden = true;
  $('status').textContent = '404: this video does not exist, is private, or cannot be played here.';
});
addEventListener('hashchange', play);
localStorage.removeItem('github-token'); // the first version of this page stored one
play();
