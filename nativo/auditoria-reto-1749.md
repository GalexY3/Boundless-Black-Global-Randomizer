# Auditoría del parche Reto 1.7.49

## Alcance del escaneo previo

- **No se alteró el ARM9 de base para ganar espacio.** La lógica de Reto se inserta en el overlay 170 a partir de 0x02181ee0 (base 0x0217f600, desplazamiento 0x28e0). El límite de código es 0x02186320, 17.472 bytes. Después están el roster de ataques revelados hasta 0x02186440 y el historial de batalla, hasta la marca de versión en 0x0218683c. El enlazador y los instaladores rechazan un segmento más largo. El ELF 1.7.48 tenía una única sección asignable .text, 17.420 bytes. Los datos de depuración no forman parte del overlay.
- Se comprobaron tabla de símbolos, secciones y relocaciones antes de proponer recortes. Se conservaron switchChoice, replacements, setupHook, scoreHook, el desvío de IA suave y los accesos nativos existentes. No se removieron datos del resto de la ROM ni se reasignó memoria de la historia.
- La ruta de batalla candidata deja que el optimizador elimine **solo** el recorrido que enumera hasta 919 movimientos al imaginar prioridades. No se elimina la prioridad: si el rival **ya mostró** un movimiento prioritario y puede impedir nuestro remate, se sigue considerando. Continúan los tipos visibles, ataques observados, PS, trampas, boosts, velocidad y una reserva prudente de daño en las líneas de varios turnos. No se consulta el set ni la orden pendiente del rival.

## Qué entra de las versiones anteriores

| Versión o grupo | Criterio preservado | Control que lo comprueba |
|---|---|---|
| 1.7.30 | El cambio debe mejorar la posición; si el activo ya gana un intercambio, quedarse es una opción real. | Matriz ARM y controles de dos golpes. El selector histórico íntegro se comparó como control negativo y no se incorporó. |
| 1.7.31–1.7.34 | Contracambios, PP disponible, evitar volver al Pokémon anterior, remates inmediatos frente a ataques de carga. | Alternancias de pivote, trampas y PP, turno de carga y Hierba Única. |
| 1.7.35–1.7.38 | Órdenes simultáneas; prioridad confirmada; movimientos con requisitos e historial por rival. | Tests del laboratorio, tests ARM de prioridad antes/después de revelar, primer turno, inmunidades y Protección. El atajo JS adicional de Campo de Hierba no se ejecutó en la comparativa 1749. |
| 1.7.39–1.7.44 | No regalar preparación; estados, etapas activas, prioridad y cobertura revelada; margen con datos incompletos; sin bucles con objetos de Elección y sin doble cambio gratuito. | Pivotes con rival potenciado, varias etapas de velocidad, respuesta a cambios, lecturas con patrones rotos y remates prioritarios. |
| 1.7.45–1.7.48 | Rocas y sueño cuando son viables, no bloquear un mejor daño por tipo, reglas como Ronquido/Poltergeist, conservar una resistencia única y proteger KO sin borrar una lectura repetida de bajo riesgo. | Suite del laboratorio y ARM: Rocas, Espora/Somnífero, exactitud y remates, requisitos, reemplazos y pivote bajo presión. |

Estas son comprobaciones de rutinas/escenarios y no equivalen a certificar toda la mecánica del juego con ROM y guardado reales. No se cambió la lógica alternativa cuando Reto está desactivado; la referencia simulada es el rival heurístico congelado, no la IA original del juego.
