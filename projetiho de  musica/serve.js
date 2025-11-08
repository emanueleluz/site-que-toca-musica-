const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");
const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static("public"));

// Cria / conecta ao banco
const db = new sqlite3.Database("./database.db");

// Cria tabelas se não existirem
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS playlists (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    image TEXT
  )`);

  db.run(`CREATE TABLE IF NOT EXISTS songs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    playlist_id INTEGER,
    title TEXT,
    url TEXT,
    FOREIGN KEY (playlist_id) REFERENCES playlists(id)
  )`);
});

// Rota: todas as playlists com músicas
app.get("/api/playlists", (req, res) => {
  db.all(`SELECT * FROM playlists`, [], (err, playlists) => {
    if (err) return res.status(500).json({ error: err.message });

    const promises = playlists.map(p => {
      return new Promise((resolve, reject) => {
        db.all(`SELECT * FROM songs WHERE playlist_id = ?`, [p.id], (err, songs) => {
          if (err) reject(err);
          else resolve({ ...p, songs });
        });
      });
    });

    Promise.all(promises)
      .then(result => res.json(result))
      .catch(e => res.status(500).json({ error: e.message }));
  });
});

// Rota: adicionar playlist
app.post("/api/playlists", (req, res) => {
  const { name, image, songs } = req.body;
  db.run(`INSERT INTO playlists (name, image) VALUES (?, ?)`, [name, image], function (err) {
    if (err) return res.status(500).json({ error: err.message });

    const playlistId = this.lastID;
    const stmt = db.prepare(`INSERT INTO songs (playlist_id, title, url) VALUES (?, ?, ?)`);

    songs.forEach(song => stmt.run(playlistId, song.title, song.url));
    stmt.finalize();

    res.json({ id: playlistId, name, image, songs });
  });
});

app.listen(PORT, () => console.log(`✅ Servidor rodando em http://localhost:${PORT}`));
