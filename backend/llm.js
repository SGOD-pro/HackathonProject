const resp = await fetch(process.env.NIM_URL + "http://localhost:8080/api/v1/chat/stream", {
  method: "POST",
  headers: {
    "Authorization": `Bearer ${process.env.NIM_API}`,
    "Content-Type": "application/json"
  },
  body: JSON.stringify({
    model: "meta/llama-3.1-70b-instruct",
    messages: [{ role: "user", content: "say hello" }],
    stream: true
  })
});

const reader = resp.body.getReader();
const decoder = new TextDecoder();

while (true) {
  const { value, done } = await reader.read();
  if (done) break;
  console.log("🔹 RAW:", decoder.decode(value));
}
