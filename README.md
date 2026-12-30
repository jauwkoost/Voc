# Helden van de VOC

De website heldenvandevoc.nl. Losse HTML-pagina's met een kleine Node-server voor het contactformulier.

## Teksten aanpassen

| Bestand | Inhoud |
| --- | --- |
| `inhoud/slagen.mjs` | Zeeslagen en reizen |
| `inhoud/helden.mjs` | Zeehelden |
| `inhoud/verhalen.mjs` | Verhalen |
| `inhoud/overig.mjs` | Tijdlijn, schepen, handelsposten en vaarroutes |
| `build.mjs` | Voorpagina, Chatham, de VOC, slavernij en overige pagina's |
| `site/` | Vormgeving, script en beelden |

## Lokaal

    npm install
    npm test      # bouwt de site en controleert alle links
    npm start     # http://localhost:3000

## Op de server

    git clone git@github.com:jauwkoost/Voc.git /home/server/docker/voc
    cd /home/server/docker/voc
    cp .env.voorbeeld .env
    docker compose up -d --build

Zet dit in de Caddyfile en herlaad Caddy:

    heldenvandevoc.nl {
        reverse_proxy 127.0.0.1:8130
    }
    www.heldenvandevoc.nl {
        redir https://heldenvandevoc.nl{uri} permanent
    }

Bijwerken: `sh /home/server/docker/voc/bijwerken.sh`

Berichten lezen: `docker exec heldenvandevoc cat /data/berichten.jsonl`

## Beelden

De schilderijen en prenten zijn rechtenvrij en komen via Wikimedia Commons. `site/beeld/spiegel.jpg` is een foto van Vasyatka1, CC BY-SA 4.0, bijgesneden.
