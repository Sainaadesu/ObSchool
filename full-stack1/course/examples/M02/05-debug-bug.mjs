// Intentionally wrong specimen for M02-05, kept separate from working code.
function validateDone(candidate) {
  debugger;
  if (!candidate.done) {
    throw new TypeError("done талбар алга");
  }
  return candidate;
}
function importOne(text) {
  const candidate = JSON.parse(text);
  return validateDone(candidate);
}
importOne('{"id":11,"title":"Ном унших","done":false}');
