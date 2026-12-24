# Christmas Countdown

Compte à rebours de Noël en plein écran, en français, pour la télé, l'ordinateur ou le téléphone.
A full-screen Christmas countdown in Canadian French for a TV, computer or phone.

**Site:** https://edmondberube-ship-it.github.io/Christmas-Countdown/

It counts down to midnight on December 25 using the device's own clock, then shows "Joyeux Noël!" with fireworks. One more window in the village lights up every hour.

## Music from a phone

Scan the QR code on the TV. Pick a song on the phone: Spotify opens it there, and the TV shows the title, artist and album.

## Santa tracker

A sleigh follows a made-up route that reaches about 610 places in every part of the world during Christmas night. It is an original tracker, not connected to Google or NORAD.

## Legal

- **No music is included or streamed here.** The phone page links to songs and public playlists on Spotify, where the music plays under Spotify's own terms.
- **Not affiliated** with, sponsored by or endorsed by Spotify or any artist. Names belong to their owners.
- **Original artwork:** the village, tree and snow are drawn in code.
- **Map:** land outline and cities from [Natural Earth](https://www.naturalearthdata.com) (public domain).
- **No tracking:** there are no cookies, ads or analytics. The browser stores a random TV code and the last song. GitHub hosts the page and may log visits.
- **Outside services:** the TV and phone exchange the chosen song, encrypted, through the public MQTT brokers of [EMQX](https://www.emqx.com/en/mqtt/public-mqtt5-broker) and [HiveMQ](https://www.hivemq.com/mqtt/public-mqtt-broker/). Song searches go to [MusicBrainz](https://musicbrainz.org). They can see the visitor's IP address, like any website.
- **Messaging** uses [Eclipse Paho](lib/paho-mqtt-min.js), under the Eclipse Public License and Eclipse Distribution License.
- **QR codes** use [qrcode-generator](lib/qrcode.js) by Kazuhiko Arase (MIT). QR Code is a registered trademark of DENSO WAVE INCORPORATED.
- **Fonts:** Lilita One and Nunito, under the SIL Open Font License 1.1. The licences are in [`fonts/`](fonts).
- **Code:** [MIT License](LICENSE), provided "as is", without warranty.
