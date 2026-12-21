# Mejora independiente del reto en dupla

La versión actual usa R18 para ambos turnos. Se propone iniciar cada ronda con una selección local de los casos comunes de bank.ts cuyo indicador transfer sea falso. Hay 23 elegibles. Barajar sus identificadores una vez por ciclo y tomar uno por ronda evita repetir la misma pregunta hasta agotar el conjunto.

Conservar en memoria el identificador, la permutación de alternativas y las dos elecciones canónicas. Mostrar una pantalla de relevo entre participantes sin la respuesta anterior. Revelar las dos razones editoriales al registrar la segunda decisión. Avanzar el índice solo al pedir otro caso. Al iniciar un nuevo ciclo, impedir que el primer caso coincida con el último del ciclo anterior. Reiniciar al cambiar de estudiante.

Pruebas propuestas para una entrega posterior incluyen 23 identificadores distintos, igualdad de enunciado y orden entre turnos, ausencia de resultados antes de la segunda elección, exclusión de reservados y cero llamadas al tutor remoto. Esta fase mantiene intacto el comportamiento de dupla.
