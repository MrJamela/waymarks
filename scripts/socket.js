/**
 * socket.js
 *
 * Holds the live socketlib socket reference and the two emit helpers that
 * other modules need to call. Kept in its own file so WaymarkRenderer can
 * import these without creating a circular dependency with waymarks.js.
 *
 * _socket is set by waymarks.js during the socketlib.ready hook.
 * emitRenderAll and emitSendToGM are thin wrappers around socketlib calls.
 */

// The socketlib socket instance — null until socketlib.ready fires
export let _socket = null;

/**
 * Called by waymarks.js to hand the socket reference to this module
 * once socketlib has registered it.
 * @param {object} socket
 */
export function setSocket(socket) {
  _socket = socket;
}

/**
 * Tells all connected clients to re-render their visible notes.
 * Used after create, delete, pin, and unpin operations where the server
 * data changed but Foundry's own hooks won't notify everyone automatically.
 */
export function emitRenderAll() {
  _socket?.executeForEveryone("renderAll");
}

/**
 * Tells the GM client that a player has sent their note to them.
 * The GM socket handler then grants Observer access and marks the note sentToGM.
 * @param {string} noteId
 */
export function emitSendToGM(noteId) {
  const gm = game.users.find(u => u.isGM && u.active);
  if (!gm) {
    ui.notifications.warn(game.i18n.localize("WAYMARKS.Notify.NeedGM"));
    return;
  }
  _socket?.executeAsUser("sendNoteToGM", gm.id, { noteId, userId: game.user.id });
}
