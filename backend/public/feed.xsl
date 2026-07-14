<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet version="1.0"
  xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
  xmlns:atom="http://www.w3.org/2005/Atom"
  exclude-result-prefixes="atom">

  <xsl:output method="html" version="1.0" encoding="UTF-8" indent="yes"/>

  <xsl:template match="/">
    <html lang="en">
      <head>
        <meta charset="UTF-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
        <title><xsl:value-of select="/rss/channel/title"/> — RSS Feed</title>
        <link rel="preconnect" href="https://fonts.googleapis.com"/>
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin="anonymous"/>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;display=swap" rel="stylesheet"/>
        <style>
          *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

          :root {
            --bg:          #0d0d14;
            --surface:     #13131f;
            --surface2:    #1a1a2e;
            --border:      #2a2a45;
            --accent:      #8b5cf6;
            --accent-dim:  #6d28d9;
            --accent-glow: rgba(139,92,246,.18);
            --text:        #e2e0f0;
            --muted:       #8b8aab;
            --tag-bg:      rgba(139,92,246,.12);
            --tag-border:  rgba(139,92,246,.35);
          }

          body {
            font-family: 'Inter', system-ui, sans-serif;
            background: var(--bg);
            color: var(--text);
            min-height: 100vh;
            line-height: 1.6;
          }

          .hero {
            background: linear-gradient(135deg, #1a0a2e 0%, #0d0d14 60%);
            border-bottom: 1px solid var(--border);
            padding: 3rem 1.5rem 2.5rem;
            text-align: center;
            position: relative;
            overflow: hidden;
          }
          .hero::before {
            content: '';
            position: absolute;
            inset: 0;
            background: radial-gradient(ellipse 70% 60% at 50% 0%, rgba(139,92,246,.22) 0%, transparent 70%);
            pointer-events: none;
          }
          .hero-badge {
            display: inline-flex;
            align-items: center;
            gap: .45rem;
            background: var(--tag-bg);
            border: 1px solid var(--tag-border);
            color: #c4b5fd;
            border-radius: 9999px;
            padding: .28rem .9rem;
            font-size: .75rem;
            font-weight: 600;
            letter-spacing: .06em;
            text-transform: uppercase;
            margin-bottom: 1.1rem;
          }
          .hero h1 {
            font-size: clamp(1.8rem, 5vw, 2.8rem);
            font-weight: 700;
            letter-spacing: -.02em;
            background: linear-gradient(135deg, #fff 30%, #c4b5fd 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
            margin-bottom: .5rem;
          }
          .hero p {
            color: var(--muted);
            font-size: 1rem;
            max-width: 520px;
            margin: 0 auto 1.4rem;
          }
          .hero-link {
            display: inline-flex;
            align-items: center;
            gap: .4rem;
            background: var(--accent);
            color: #fff;
            text-decoration: none;
            padding: .55rem 1.25rem;
            border-radius: 8px;
            font-size: .875rem;
            font-weight: 600;
            transition: background .2s, transform .15s, box-shadow .2s;
            box-shadow: 0 0 24px rgba(139,92,246,.35);
          }
          .hero-link:hover {
            background: var(--accent-dim);
            transform: translateY(-1px);
            box-shadow: 0 0 32px rgba(139,92,246,.5);
          }

          .how-to {
            background: var(--surface);
            border-bottom: 1px solid var(--border);
            padding: .9rem 1.5rem;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: .6rem;
            font-size: .82rem;
            color: var(--muted);
            flex-wrap: wrap;
            text-align: center;
          }
          .how-to strong { color: #c4b5fd; }
          .how-to code {
            background: var(--surface2);
            border: 1px solid var(--border);
            border-radius: 5px;
            padding: .15rem .45rem;
            font-family: 'Fira Code', ui-monospace, monospace;
            color: #a78bfa;
            font-size: .8rem;
            user-select: all;
          }

          main {
            max-width: 780px;
            margin: 0 auto;
            padding: 2.5rem 1.25rem 4rem;
          }
          .section-label {
            font-size: .7rem;
            font-weight: 700;
            letter-spacing: .1em;
            text-transform: uppercase;
            color: var(--muted);
            margin-bottom: 1.5rem;
            display: flex;
            align-items: center;
            gap: .65rem;
          }
          .section-label::after {
            content: '';
            flex: 1;
            height: 1px;
            background: var(--border);
          }

          .card {
            background: var(--surface);
            border: 1px solid var(--border);
            border-radius: 14px;
            padding: 1.5rem 1.75rem;
            margin-bottom: 1.1rem;
            text-decoration: none;
            display: block;
            transition: border-color .2s, transform .18s, box-shadow .2s;
            position: relative;
            overflow: hidden;
            color: inherit;
          }
          .card::before {
            content: '';
            position: absolute;
            top: 0; left: 0; right: 0;
            height: 2px;
            background: linear-gradient(90deg, var(--accent), #ec4899);
            opacity: 0;
            transition: opacity .2s;
          }
          .card:hover {
            border-color: var(--accent);
            transform: translateY(-2px);
            box-shadow: 0 8px 32px rgba(139,92,246,.18);
          }
          .card:hover::before { opacity: 1; }

          .card-title {
            font-size: 1.05rem;
            font-weight: 600;
            color: #e2e0f0;
            margin-bottom: .45rem;
            line-height: 1.4;
            transition: color .2s;
          }
          .card:hover .card-title { color: #c4b5fd; }

          .card-meta {
            display: flex;
            align-items: center;
            gap: .8rem;
            font-size: .78rem;
            color: var(--muted);
            margin-bottom: .75rem;
            flex-wrap: wrap;
          }

          .card-desc {
            font-size: .88rem;
            color: #9e9cbd;
            line-height: 1.65;
          }

          .card-arrow {
            display: inline-flex;
            align-items: center;
            gap: .3rem;
            margin-top: .9rem;
            font-size: .78rem;
            font-weight: 600;
            color: var(--accent);
            letter-spacing: .02em;
          }

          footer {
            text-align: center;
            padding: 2rem 1rem;
            border-top: 1px solid var(--border);
            color: var(--muted);
            font-size: .78rem;
          }
          footer a { color: var(--accent); text-decoration: none; }
          footer a:hover { text-decoration: underline; }
        </style>
      </head>
      <body>

        <header class="hero">
          <div class="hero-badge">&#128313; RSS Feed</div>
          <h1><xsl:value-of select="/rss/channel/title"/></h1>
          <p><xsl:value-of select="/rss/channel/description"/></p>
          <a class="hero-link" href="{/rss/channel/link}">
            &#127760; Visit the blog
          </a>
        </header>

        <div class="how-to">
          <strong>Subscribe in your RSS reader:</strong>
          copy <code><xsl:value-of select="/rss/channel/link"/>/rss.xml</code> and paste it into your reader
        </div>

        <main>
          <div class="section-label">
            Latest articles &#8212; <xsl:value-of select="count(/rss/channel/item)"/> posts
          </div>

          <xsl:for-each select="/rss/channel/item">
            <a class="card" href="{link}" target="_blank" rel="noopener noreferrer">
              <div class="card-title"><xsl:value-of select="title"/></div>
              <div class="card-meta">
                <span>&#128197; <xsl:value-of select="pubDate"/></span>
                <xsl:if test="author">
                  <span>&#128100; <xsl:value-of select="author"/></span>
                </xsl:if>
              </div>
              <div class="card-desc"><xsl:value-of select="description"/></div>
              <div class="card-arrow">Read article &#8594;</div>
            </a>
          </xsl:for-each>
        </main>

        <footer>
          <p>
            This is an RSS feed. Subscribe by copying the URL into your reader
            (e.g. <a href="https://feedly.com" target="_blank" rel="noopener">Feedly</a>,
            <a href="https://www.inoreader.com" target="_blank" rel="noopener">Inoreader</a>,
            <a href="https://netnewswire.com" target="_blank" rel="noopener">NetNewsWire</a>).
          </p>
        </footer>

      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
