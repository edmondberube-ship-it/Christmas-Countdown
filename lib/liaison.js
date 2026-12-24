// Links the TV page and the phone page through public MQTT brokers.
// The room code stays in the QR code: the topic is a hash of it, and every message is encrypted with it.
var Liaison = function (room, onMessage, onState) {
  var hosts = [['broker.emqx.io', 8084], ['broker.hivemq.com', 8884]], clients = [], seen = {}, topic = '', key = null;
  var S = crypto.subtle, recent = null;
  var enc = { encode: function (t) { var u = unescape(encodeURIComponent(t)), b = new Uint8Array(u.length); for (var i = 0; i < u.length; i++) b[i] = u.charCodeAt(i); return b; } };
  var dec = { decode: function (p) { return decodeURIComponent(escape([].map.call(new Uint8Array(p), function (c) { return String.fromCharCode(c); }).join(''))); } };
  function hex(b) { return [].map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join(''); }
  function rand(n) { return crypto.getRandomValues(new Uint8Array(n)); }
  function up() { return clients.filter(function (c) { return c.ok; }); }
  function take(msg) {
    var b = msg.payloadBytes;
    if (!b || b.length < 29 || b.length > 2000) return;
    b = new Uint8Array(b);
    S.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, key, b.slice(12)).then(function (p) {
      var m = JSON.parse(dec.decode(p));
      if (seen[m.id] || Math.abs(Date.now() - m.at) > 864e5) return;
      seen[m.id] = 1; onMessage(m);
    }).catch(function () {});
  }
  function connect(c) {
    if (c.ok || c.busy) return;
    c.busy = true;
    var q = c.q = new Paho.Client(c.host, c.port, '/mqtt', 'noel' + hex(rand(8)));
    function down() { if (c.q !== q) return; c.ok = c.busy = false; if (onState) onState(up().length > 0); clearTimeout(c.t); c.t = setTimeout(function () { connect(c); }, 6000); }
    q.onMessageArrived = take;
    q.onConnectionLost = down;
    q.connect({ useSSL: true, timeout: 10, keepAliveInterval: 30, onFailure: down, onSuccess: function () {
      q.subscribe(topic, { onSuccess: function () { c.ok = true; c.busy = false; if (onState) onState(true); if (recent && Date.now() - recent.at < 60000) post(c, recent.b); }, onFailure: down });
    } });
  }
  function push(bytes) {
    recent = { b: bytes, at: Date.now() }; // sent again to a broker that connects a little later
    up().forEach(function (c) { post(c, bytes); });
  }
  function post(c, bytes) { try { c.q.send(topic, bytes, 0, false); } catch (e) {} }
  var ready = S.digest('SHA-256', enc.encode('cle:' + room)).then(function (k) {
    return S.importKey('raw', k, 'AES-GCM', false, ['encrypt', 'decrypt']);
  }).then(function (k) { key = k; return S.digest('SHA-256', enc.encode('sujet:' + room)); }).then(function (t) {
    topic = 'noel/' + hex(t).slice(0, 32);
    clients = hosts.map(function (h) { return { host: h[0], port: h[1] }; });
    clients.forEach(connect);
  });
  return {
    send: function (m) {
      m.id = hex(rand(8)); m.at = Date.now(); seen[m.id] = 1;
      var iv = rand(12);
      return ready.then(function () { return S.encrypt({ name: 'AES-GCM', iv: iv }, key, enc.encode(JSON.stringify(m))); }).then(function (x) {
        var b = new Uint8Array(12 + x.byteLength); b.set(iv); b.set(new Uint8Array(x), 12); push(b);
      });
    },
    online: function () { return up().length > 0; },
    // a phone that was in another app can hold dead sockets, so start fresh
    reopen: function () { clients.forEach(function (c) { clearTimeout(c.t); var q = c.q; c.q = null; c.ok = c.busy = false; try { q.disconnect(); } catch (e) {} connect(c); }); }
  };
};
