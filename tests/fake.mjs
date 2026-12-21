export function fake(answer, status = 200, ms = 0) {
  const calls = [];
  const send = async (url, init) => {
    calls.push({ url, body: JSON.parse(init.body) });
    if (ms)
      await new Promise((resolve, reject) => {
        const t = setTimeout(resolve, ms);
        init.signal.addEventListener(
          "abort",
          () => {
            clearTimeout(t);
            reject(Error("cancelled"));
          },
          { once: true },
        );
      });
    return Response.json(
      {
        status: "completed",
        output: [
          {
            type: "message",
            content: [{ type: "output_text", text: JSON.stringify(answer) }],
          },
        ],
      },
      { status },
    );
  };
  return { send, calls };
}
