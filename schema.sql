CREATE TABLE IF NOT EXISTS games (id TEXT PRIMARY KEY, player INTEGER NOT NULL, points INTEGER NOT NULL, ok INTEGER NOT NULL, n INTEGER NOT NULL, created INTEGER DEFAULT (unixepoch()));
CREATE TABLE IF NOT EXISTS totals (player INTEGER PRIMARY KEY, points INTEGER, ok INTEGER, n INTEGER, games INTEGER);
CREATE TRIGGER IF NOT EXISTS tally AFTER INSERT ON games BEGIN
INSERT INTO totals VALUES(new.player,new.points,new.ok,new.n,1)
ON CONFLICT(player) DO UPDATE SET points=points+new.points,ok=ok+new.ok,n=n+new.n,games=games+1;
END;
CREATE TRIGGER IF NOT EXISTS untally AFTER DELETE ON games BEGIN
UPDATE totals SET points=points-old.points,ok=ok-old.ok,n=n-old.n,games=games-1 WHERE player=old.player;
DELETE FROM totals WHERE player=old.player AND games=0;
END;


-- IDs moderados não podem voltar ao ranking por reenvio.
CREATE TABLE IF NOT EXISTS ranking_removed (id TEXT PRIMARY KEY);
CREATE TRIGGER IF NOT EXISTS ranking_removed_record AFTER DELETE ON games BEGIN
INSERT OR IGNORE INTO ranking_removed(id) VALUES(old.id);
END;
