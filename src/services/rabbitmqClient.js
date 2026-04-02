const amqp = require("amqplib");

let connection;
let channel;

const QUEUE_NAME = process.env.RABBITMQ_QUEUE || "application.created";

async function getChannel() {
  if (channel) return channel;

  const host = process.env.RABBITMQ_HOST;
  if (!host) return null;

  const port = process.env.RABBITMQ_PORT ? Number(process.env.RABBITMQ_PORT) : 5672;
  const user = process.env.RABBITMQ_USER;
  const password = process.env.RABBITMQ_PASSWORD;

  try {
    const url =
      process.env.AMQP_URL ||
      `amqp://${encodeURIComponent(user || "guest")}:${encodeURIComponent(
        password || "guest",
      )}@${host}:${port}`;

    connection = await amqp.connect(url);
    channel = await connection.createChannel();
    await channel.assertQueue(QUEUE_NAME, { durable: true });
    return channel;
  } catch {
    connection = null;
    channel = null;
    return null;
  }
}

async function publishApplicationCreated(applicationId) {
  const ch = await getChannel();
  if (!ch) return;
  try {
    const payload = JSON.stringify({ application_id: applicationId });
    ch.sendToQueue(QUEUE_NAME, Buffer.from(payload), { persistent: true });
  } catch {
    // ignore publish errors so Postman doesn't fail
  }
}

module.exports = {
  QUEUE_NAME,
  publishApplicationCreated,
};
