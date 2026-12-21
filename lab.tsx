import { useState } from "react";
const tasks = [
  [
    "Recepción",
    "La carpeta contiene solicitud, plano y recibo. Separa los anexos del escrito principal.",
    "Plano",
    "Recibo",
    "Solicitud",
    "Se registran dos anexos y un escrito principal.",
  ],
  [
    "Expediente de Compras",
    "Serie Contratos · TRD ficticia. Gestión 2 años, Central 5, conservación total. Ordena las etapas desde el cierre.",
    "Gestión · años 1 y 2",
    "Primaria → Central · años 3 a 7",
    "Secundaria → Histórico",
    "La primera transferencia lleva el expediente al Central. La conservación total determina el destino permanente.",
  ],
  [
    "En ventanilla",
    "«Vengo por el papel de ayer». Elige cómo continuar.",
    "¿Busca una copia o una constancia?",
    "¿Prefiere volver mañana?",
    "¿Va a iniciar otro trámite?",
    "«La constancia. No tengo internet».",
  ],
  [
    "Conteo de útiles",
    "Completa el kárdex. El punto de reposición es 15 o menos. La meta es 30 unidades.",
    "Entrada",
    "Salida",
    "Conteo físico",
    "El físico se contrasta con el saldo teórico antes de ajustar.",
  ],
  [
    "Recorrido",
    "Son las 8:00. Cada parada tarda diez minutos. Caja cierra a las 8:15, Compras a las 8:25 y Archivo a las 9:00. Ordena las visitas.",
    "Caja",
    "Compras",
    "Archivo",
    "Llegas a las 8:10, 8:20 y 8:30. Conserva un comprobante por entrega.",
  ],
  [
    "Relevo",
    "El canal interno acepta solo el ID del pendiente y el área responsable. Elige los campos que comunicarías.",
    "ID de solicitud",
    "Área asignada",
    "Dirección particular",
    "Comparte lo necesario. Reflexiona sobre cómo confirmarías que el relevo comprendió el pendiente.",
  ],
  [
    "Comparar fuentes",
    "Ordena el trabajo. Identifica primero funciones, luego vacantes y finalmente las instrucciones para presentar la prueba.",
    "Ficha del manual",
    "Oferta específica",
    "Guía de presentación",
    "Cada documento responde una pregunta distinta. Confirma que correspondan al mismo proceso.",
  ],
  [
    "Corrección de oficio",
    "Soporte · Compras, 12 de mayo, dos planos. Marca los campos equivocados del borrador.",
    "Para Caja",
    "Anexos · un plano",
    "Fecha · 12 de mayo",
    "El oficio corregido debe dirigirse a Compras y relacionar los dos planos.",
  ],
  [
    "Permisos",
    "Una persona debe revisar y comentar, sin cambiar los datos. Selecciona los permisos mínimos del ejercicio.",
    "Ver",
    "Comentar",
    "Editar celdas",
    "Limitar los permisos protege la hoja original.",
  ],
  [
    "Preparar el salón",
    "La jornada requiere acceso sin escalones y capacidad para 35. Marca los dos recursos que cubren las necesidades.",
    "Auditorio de 40",
    "Rampa habilitada",
    "Aula de 30",
    "Se cubren aforo y acceso. Si cambia el salón, confirma ambos antes de avisar.",
  ],
  [
    "Ciclo de mejora",
    "Ya se definió la meta de espera. Ordena las acciones restantes del ciclo.",
    "Probar el turno digital",
    "Comparar tiempos con la meta",
    "Ajustar el proceso según resultados",
    "Después de planear sigue hacer, verificar y actuar.",
  ],
];
export function Lab({ t }: { t: number }) {
  const [v, V] = useState<number[]>([]),
    [result, R] = useState(""),
    [stage, S] = useState(false),
    [qty, Q] = useState([6, 11, 14]);
  const [title, doc, a, b, c, why] = tasks[t],
    ordered = [1, 4, 6, 10].includes(t);
  const balance = 20 + qty[0] - qty[1];
  return (
    <section className="lab">
      <small>Ejercicio guiado · {title}</small>
      <p>{doc}</p>
      {t === 3 ? (
        <>
          {["Entrada", "Salida", "Conteo físico"].map((x, i) => (
            <label key={i}>
              {x}{" "}
              <input
                type="number"
                min="0"
                max="1000"
                value={qty[i]}
                onChange={(e) =>
                  Q(
                    qty.map((n, k) =>
                      i === k
                        ? Math.min(
                            1000,
                            Math.max(0, Math.round(+e.target.value)),
                          )
                        : n,
                    ),
                  )
                }
              />
            </label>
          ))}
          <div aria-live="polite">
            Inicial 20 + {qty[0]} − {qty[1]} = {balance}
            <p>Diferencia física · {qty[2] - balance}</p>
            {balance < 0
              ? "Revisa las salidas. Superan las existencias."
              : qty[2] !== balance
                ? "Recuenta y revisa los vales antes de reponer."
                : balance <= 15
                  ? "Solicita " + (30 - balance) + " unidades."
                  : "Saldo sobre el mínimo."}
          </div>
        </>
      ) : t === 2 ? (
        <>
          {stage && <p>{why}</p>}
          {(stage
            ? ["Le llegará un enlace.", "Puede recogerla aquí con el radicado."]
            : [a, b, c]
          ).map((x, i) => (
            <button
              className="option"
              key={x}
              onClick={() => {
                if (!stage && i === 0) {
                  S(true);
                  R("");
                } else
                  R(
                    stage
                      ? i === 1
                        ? "«Gracias, volveré con mi comprobante». Canal acordado."
                        : "«No tengo acceso». Busca otro canal."
                      : i === 1
                        ? "«Antes de regresar necesito saber si es aquí». Aclara el trámite."
                        : "«Ya hice el trámite». Pregunta qué necesita retirar.",
                  );
              }}
            >
              {x}
            </button>
          ))}
        </>
      ) : (
        <>
          {[2, 0, 1].map((i) => (
            <button
              className="option"
              key={i}
              aria-pressed={v.includes(i)}
              onClick={() => {
                V(v.includes(i) ? v.filter((x) => x !== i) : [...v, i]);
                R("");
              }}
            >
              {v.includes(i) ? (ordered ? v.indexOf(i) + 1 + ". " : "✓ ") : ""}
              {[a, b, c][i]}
            </button>
          ))}
          <button
            onClick={() =>
              R(
                (
                  ordered
                    ? v.join() === "0,1,2"
                    : v.length === 2 && !v.includes(2)
                )
                  ? "Correcto. " + why
                  : ordered
                    ? "Revisa la secuencia y vuelve a tocar cada elemento para quitarlo."
                    : "Revisa el soporte. Debes marcar dos elementos que cumplan la condición.",
              )
            }
          >
            Comprobar
          </button>
        </>
      )}
      <p role="status">{result}</p>
      <button
        onClick={() => {
          R("");
          S(false);
          V([]);
          Q([6, 11, 14]);
        }}
      >
        Reiniciar ejercicio
      </button>
    </section>
  );
}
