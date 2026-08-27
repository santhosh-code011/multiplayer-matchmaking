const functions = require("firebase-functions");
const admin = require("firebase-admin");

admin.initializeApp();
const db = admin.firestore();

exports.joinQueue = functions.https.onCall(async (request) => {
  const { playerId, nickname } = request.data;

  const queueSnapshot = await db.collection("queue").limit(1).get();

  if (!queueSnapshot.empty) {
    const waitingPlayerDoc = queueSnapshot.docs[0];
    const waitingPlayer = waitingPlayerDoc.data();

    const matchRef = await db.collection("matches").add({
      player1: { playerId: waitingPlayer.playerId, nickname: waitingPlayer.nickname },
      player2: { playerId, nickname },
      createdAt: new Date(),
    });

    await waitingPlayerDoc.ref.delete();

    return { status: "matched", matchId: matchRef.id };
  } else {
    const queueRef = await db.collection("queue").add({
      playerId,
      nickname,
      joinedAt: new Date(),
    });

    return { status: "waiting", queueId: queueRef.id };
  }
});

exports.leaveQueue = functions.https.onCall(async (request) => {
  const { queueId } = request.data;

  await db.collection("queue").doc(queueId).delete();

  return { status: "left" };
});