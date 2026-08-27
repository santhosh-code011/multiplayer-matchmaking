import { useState, useEffect } from "react";
import { collection, query, where, onSnapshot, addDoc, deleteDoc, doc, getDocs, limit } from "firebase/firestore";
import { db } from "./firebase";

function App() {
  const [nickname, setNickname] = useState("");
  const [playerId] = useState(() => "player_" + Math.random().toString(36).slice(2, 10));
  const [status, setStatus] = useState("idle");
  const [queueId, setQueueId] = useState(null);
  const [opponent, setOpponent] = useState(null);

  const handleFindMatch = async () => {
    if (!nickname.trim()) return;
    setStatus("waiting");

    const queueSnap = await getDocs(query(collection(db, "queue"), limit(1)));

    if (!queueSnap.empty) {
      const waitingDoc = queueSnap.docs[0];
      const waitingPlayer = waitingDoc.data();

      const matchRef = await addDoc(collection(db, "matches"), {
        player1: { playerId: waitingPlayer.playerId, nickname: waitingPlayer.nickname },
        player2: { playerId, nickname },
        createdAt: new Date(),
      });

      await deleteDoc(doc(db, "queue", waitingDoc.id));
      setOpponent(waitingPlayer);
      setStatus("matched");
    } else {
      const queueRef = await addDoc(collection(db, "queue"), {
        playerId,
        nickname,
        joinedAt: new Date(),
      });
      setQueueId(queueRef.id);
    }
  };

  const handleCancel = async () => {
    if (queueId) await deleteDoc(doc(db, "queue", queueId));
    setStatus("idle");
    setQueueId(null);
  };

  const handlePlayAgain = () => {
    setStatus("idle");
    setOpponent(null);
    setNickname("");
    setQueueId(null);
  };

  useEffect(() => {
    if (status !== "waiting") return;

    const q1 = query(collection(db, "matches"), where("player2.playerId", "==", playerId));
    const q2 = query(collection(db, "matches"), where("player1.playerId", "==", playerId));

    const unsub1 = onSnapshot(q1, (snap) => {
      snap.forEach((docSnap) => {
        setOpponent(docSnap.data().player1);
        setStatus("matched");
      });
    });
    const unsub2 = onSnapshot(q2, (snap) => {
      snap.forEach((docSnap) => {
        setOpponent(docSnap.data().player2);
        setStatus("matched");
      });
    });

    return () => { unsub1(); unsub2(); };
  }, [status, playerId]);

  return (
    <div style={{ textAlign: "center", marginTop: "80px", fontFamily: "sans-serif" }}>
      <h1>🎮 Matchmaking Game</h1>

      {status === "idle" && (
        <div>
          <input placeholder="Enter nickname" value={nickname} onChange={(e) => setNickname(e.target.value)} style={{ padding: "10px", fontSize: "16px" }} />
          <br /><br />
          <button onClick={handleFindMatch} style={{ padding: "10px 20px", fontSize: "16px" }}>Find Match</button>
        </div>
      )}

      {status === "waiting" && (
        <div>
          <p>🔎 Waiting for an opponent...</p>
          <button onClick={handleCancel} style={{ padding: "10px 20px" }}>Cancel</button>
        </div>
      )}

      {status === "matched" && (
        <div>
          <h2>✅ Match Found!</h2>
          <p>You are playing against: <b>{opponent?.nickname}</b></p>
          <button onClick={handlePlayAgain} style={{ padding: "10px 20px" }}>Play Again</button>
        </div>
      )}
    </div>
  );
}

export default App;