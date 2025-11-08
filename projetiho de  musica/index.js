const container = document.getElementById("playlistContainer");
const audioPlayer = document.getElementById("audioPlayer");
const searchInput = document.getElementById("searchInput");

let playlists = [];

async function fetchPlaylists() {
  const res = await fetch("/api/playlists");
  playlists = await res.json();
  render}
