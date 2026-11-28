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
