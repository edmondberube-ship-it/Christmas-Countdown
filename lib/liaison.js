// Links the TV page and the phone page through ntfy.sh, a public relay.
// Only a random room code, song details and short status messages are sent.
var Liaison = function (room, onMessage) {
  var base = 'https://ntfy.sh/noel-' + room, last = '', source = null, timer = null, seen = {};
  function take(e) {
    if (!e || e.event !== 'message' || seen[e.id]) return;
    seen[e.id] = 1; last = e.id;
    var m; try { m = JSON.parse(e.message); } catch (x) { return; }
    if (m && typeof m.k === 'string') onMessage(m);
  }
  function later(ms) { clearTimeout(timer); timer = setTimeout(open, ms); }
  function open() {
    if (source) source.close();
    var since = last ? '?since=' + last : '';
    if (!window.EventSource) return poll();
    source = new EventSource(base + '/sse' + since);
    source.onmessage = function (e) { try { take(JSON.parse(e.data)); } catch (x) {} };
    source.onerror = function () { source.close(); later(8000); };
  }
  function poll() {
    var x = new XMLHttpRequest();
    x.open('GET', base + '/json?poll=1&since=' + (last || '30s'));
    x.onload = function () { x.responseText.split('\n').forEach(function (l) { try { take(JSON.parse(l)); } catch (e) {} }); };
    x.onloadend = function () { later(10000); };
    x.send();
  }
  open();
  return {
    send: function (m) {
      var body = JSON.stringify(m);
      if (window.fetch) return fetch(base, { method: 'POST', body: body, keepalive: true }).then(function (r) { if (!r.ok) throw r.status; });
      var x = new XMLHttpRequest(); x.open('POST', base); x.send(body);
    },
    reopen: open
  };
};
