# Proceso de desarrollo con agentes

Registro de cómo hemos usado agentes de IA (JetBrains Air) durante el hackathon.
Añadid una entrada por tarea relevante, con capturas si es posible.

| Hora | Persona | Agente | Tarea | Resultado / notas |
|------|---------|--------|-------|-------------------|
|      |         |        | Scaffold del monorepo | |
| 2026-11-28 | Héctor | Claude Code (Opus 5.5) | Pistes pregenerades per problema, espai per a la mascota i registre de pistes usades per alumne | Fet: JSON a data/levels, GET /api/levels/{id}, event hint:reveal, taula hint_usage; tsc i prova e2e de sockets OK |
| 2026-11-28 | Héctor | Claude Code (Opus 5.5) | Mascota que parla amb bafarada (estil assistent d'escriptori) al panell de pistes | Fet: Pet + PetCharacter (SVG provisional) + useTypewriter; tsc OK, falta revisar-ho al navegador |
| 2026-11-28 | Héctor | Claude Code (Opus 5.5) | Panell de pistes com a xat: mascota a baix i bafarades que pugen | Fet: PetChat + SpeechBubble; tsc OK i comprovat amb captura al navegador |
| 2026-11-28 | Héctor | Claude Code (Opus 5.5) | Minimitzar el panell de pistes (queda només la mascota en una franja) | Fet: panell col·lapsable de react-resizable-panels; tsc OK i comprovat al navegador (es conserven les pistes obertes) |
| 2026-11-28 | Héctor | Claude Code (Opus 5.5) | Pestanya FAQ al panell de l'alumne (com executar, print() per depurar, errors, bucles infinits…) | Fet: data/faq.json + GET /api/faq, TutorPanel amb pestanyes Pistes/FAQ; tsc OK i comprovat al navegador |
| 2026-11-28 | Héctor | Claude Code (Opus 5.5) | IDE del professor: mateix IDE que l'alumne amb xat d'IA que genera codi amb errors i els marca a l'editor | Fet: Ide genèric amb panell lateral, POST /api/teacher/assistant (sortida estructurada + recàlcul de línies), marcadors de Monaco, resposta de reserva sense clau; tsc OK, provat al navegador (sense clau) i camí d'IA amb client simulat |
| 2026-11-28 | Héctor | Claude Code (Opus 5.5) | Sessió estil Kahoot: el professor envia exercicis des del seu IDE, correcció automàtica per sortida, classificació en directe dins l'IDE i final automàtic per als alumnes | Fet: taules exercises/room_students, events exercise:publish/attempt/assigned i session:end, pistes i solució generades per IA (la solució s'executa al navegador del professor); tsc OK i prova e2e amb 3 navegadors (sense clau d'IA) |
| 2026-11-28 | Héctor | Claude Code (Opus 5.5) | Botó «Comprovar» per a l'alumne: diu si l'exercici està corregit del tot | Fet: botó a la barra de l'editor + ordre de terminal comprovar; executar ja no compta com a intent; tsc OK i provat al navegador |
| 2026-11-28 | Héctor | Claude Code (Opus 5.5) | Revisió d'idioma: tots els textos visibles en català | Fet: Home, tauler i IDE del professor traduïts del castellà, errors del servidor i resposta de reserva en català, l'assistent del professor respon en català, `lang="ca"`; tsc OK |
| 2026-11-28 | Héctor | Claude Code (Opus 5.5) | Bloquejar «Comprovar» quan l'exercici ja està resolt i avís d'esperar el professor | Fet: bloqueig al client i al servidor (no suma intents), estat resolt que sobreviu a recarregar, capa «Esperant el professor» + missatge de la mascota; tsc OK i provat al navegador |
| 2026-11-28 | Héctor | Claude Code (Opus 5.5) | Instruccions editables per als agents d'IA del producte (problem-maker.md i hint-maker.md) | Fet: data/agents/*.md carregats a cada petició; format de resposta i regla pedagògica fixos al codi; AGENTS.md actualitzat; provat amb OpenAI real i sense clau |
| 2026-11-28 | Héctor | Claude Code (Opus 5.5) | Norma d'idioma a AGENTS.md: text visible en català, prompts dels agents en anglès | Fet: norma afegida; problem-maker.md, hint-maker.md i parts fixes traduïts a l'anglès amb sortida obligatòria en català; revisat que la UI ja és tota en català; provat amb OpenAI real |
