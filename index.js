const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// ---------- MOCK SONG DATABASE ----------
const songs = [
  { id: 1, name: "Adventure", artist: "Artist A", album: "Album 1", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3", cover: "https://picsum.photos/200?random=1" },
  { id: 2, name: "Chill Vibes", artist: "Artist B", album: "Album 2", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3", cover: "https://picsum.photos/200?random=2" },
  { id: 3, name: "Electro Beat", artist: "Artist C", album: "Album 3", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3", cover: "https://picsum.photos/200?random=3" },
  { id: 4, name: "Morning Sun", artist: "Artist D", album: "Album 4", url: "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3", cover: "https://picsum.photos/200?random=4" }
];

let playlist = [];
let nowPlayingId = null;

// ---------- APIs ----------
app.get("/api/songs", (req, res) => res.json(songs));
app.get("/api/playlist", (req, res) => res.json({ playlist, nowPlayingId }));

app.post("/api/playlist", (req, res) => {
  const song = songs.find(s => s.id === req.body.id);
  if (song && !playlist.find(p => p.id === song.id)) playlist.push(song);
  nowPlayingId = song.id;
  res.json({ playlist, nowPlayingId });
});

app.delete("/api/playlist/:id", (req, res) => {
  playlist = playlist.filter(p => p.id != req.params.id);
  if (nowPlayingId == req.params.id) nowPlayingId = null;
  res.json({ playlist, nowPlayingId });
});

// ---------- FRONTEND ----------
app.get("/", (req, res) => {
  res.send(`
<!DOCTYPE html>
<html>
<head>
  <title>Spotify Clone</title>
  <script src="https://unpkg.com/react@18/umd/react.development.js"></script>
  <script src="https://unpkg.com/react-dom@18/umd/react-dom.development.js"></script>
  <script src="https://unpkg.com/axios/dist/axios.min.js"></script>
  <style>
    body { margin:0; font-family: 'Segoe UI', sans-serif; background:#121212; color:white; }
    .app { display: flex; height: 100vh; }
    .sidebar { width: 220px; background:#040404; padding:20px; display:flex; flex-direction:column; }
    .sidebar h2 { color:#1DB954; margin-bottom:30px; }
    .sidebar div { margin: 15px 0; cursor:pointer; }
    .main { flex:1; padding:20px; overflow-y:auto; }
    h1 { color:#1DB954; text-align:center; margin-bottom:20px; }
    .songs-grid { display:grid; grid-template-columns: repeat(auto-fit,minmax(200px,1fr)); gap:20px; }
    .song-card { background:#181818; border-radius:12px; padding:10px; display:flex; flex-direction:column; align-items:center; transition:transform 0.3s, box-shadow 0.3s; }
    .song-card:hover { transform: translateY(-5px); box-shadow:0 10px 20px #1DB954; }
    .song-card img { width:100%; border-radius:8px; }
    .song-name { font-weight:bold; margin-top:10px; }
    .artist-name { font-size:14px; color:#b3b3b3; }
    .add-btn { margin-top:10px; width:100%; padding:8px; border:none; border-radius:20px; background:#1DB954; color:black; cursor:pointer; transition:0.2s; }
    .add-btn:hover { background:#17a44b; transform:scale(1.05); }
    .playlist { margin-top:40px; }
    .playlist h2 { color:#1DB954; margin-bottom:15px; }
    .playlist-item { display:flex; justify-content:space-between; align-items:center; background:#181818; padding:10px; border-radius:10px; margin-top:10px; transition:0.2s; }
    .playlist-item:hover { box-shadow:0 5px 15px #1DB954; }
    .playlist-item.now-playing { border-left:5px solid #1DB954; padding-left:8px; }
    .audio-player { width:100%; margin-top:5px; outline:none; border-radius:6px; }
    .remove-btn { background:#ff4d4d; color:white; border:none; padding:5px 12px; border-radius:20px; cursor:pointer; }
    .remove-btn:hover { background:#c92a2a; }
  </style>
</head>
<body>
  <div class="app">
    <div class="sidebar">
      <h2>Spotify</h2>
      <div>Home</div>
      <div>Search</div>
      <div>Your Library</div>
    </div>
    <div class="main">
      <h1>All Songs</h1>
      <div id="root"></div>
    </div>
  </div>

<script>
const { useState, useEffect } = React;

function App() {
  const [songs, setSongs] = useState([]);
  const [playlist, setPlaylist] = useState([]);
  const [nowPlayingId, setNowPlayingId] = useState(null);

  useEffect(() => {
    axios.get("/api/songs").then(res => setSongs(res.data));
    loadPlaylist();
  }, []);

  const loadPlaylist = () => {
    axios.get("/api/playlist").then(res => {
      setPlaylist(res.data.playlist);
      setNowPlayingId(res.data.nowPlayingId);
    });
  }

  const addToPlaylist = id => { axios.post("/api/playlist",{id}).then(loadPlaylist); }
  const removeFromPlaylist = id => { axios.delete("/api/playlist/"+id).then(loadPlaylist); }

  return React.createElement("div", null,
    React.createElement("div", { className:"songs-grid" },
      songs.map(s =>
        React.createElement("div",{className:"song-card",key:s.id},
          React.createElement("img",{src:s.cover}),
          React.createElement("div",{className:"song-name"}, s.name),
          React.createElement("div",{className:"artist-name"}, s.artist),
          React.createElement("button",{className:"add-btn", onClick:()=>addToPlaylist(s.id)}, "Add to Playlist")
        )
      )
    ),
    React.createElement("div",{className:"playlist"},
      React.createElement("h2",null,"Playlist"),
      playlist.map(p =>
        React.createElement("div",{className:"playlist-item"+(p.id===nowPlayingId?" now-playing":""),key:p.id},
          React.createElement("div",null,p.name+" - "+p.artist),
          React.createElement("div",null,
            React.createElement("audio",{className:"audio-player",controls:true,src:p.url}),
            React.createElement("button",{className:"remove-btn",onClick:()=>removeFromPlaylist(p.id)},"Remove")
          )
        )
      )
    )
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(React.createElement(App));
</script>
</body>
</html>
  `);
});

// ---------- SERVER ----------
app.listen(5000,()=>{ console.log("Server running at http://localhost:5000"); });
