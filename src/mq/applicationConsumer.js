const amqp = require("amqplib");
const pool = require("../config/db");
const { sendEmailForApplication } = require("./sendEmailForApplication");

const QUEUE_NAME = process.env.RABBITMQ_QUEUE || "application.created";

async function createAmqpChannel() {
  const host = process.env.RABBITMQ_HOST;
  if (!host) return null;

  const port = process.env.RABBITMQ_PORT ? Number(process.env.RABBITMQ_PORT) : 5672;
  const user = process.env.RABBITMQ_USER || "guest";
  const password = process.env.RABBITMQ_PASSWORD || "guest";

  const url =
    process.env.AMQP_URL ||
    `amqp://${encodeURIComponent(user)}:${encodeURIComponent(password)}@${host}:${port}`;

  const connection = await amqp.connect(url);
  const channel = await connection.createChannel();
  await channel.assertQueue(QUEUE_NAME, { durable: true });
  return channel;
}

async function runConsumer() {
  const channel = await createAmqpChannel();
  if (!channel) {
    return;
  }

  await channel.consume(
    QUEUE_NAME,
    async (msg) => {
      if (!msg) return;
      try {
        const parsed = JSON.parse(msg.content.toString("utf8"));
        const applicationId = parsed.application_id;
        if (!applicationId) {
          channel.ack(msg);
          return;
        }

        await sendEmailForApplication(applicationId);
        channel.ack(msg);
      } catch (err) {
        // prevent infinite poison messages
        channel.ack(msg);
      }
    },
    { noAck: false },
  );
}

// eslint-disable-next-line no-unused-vars
runConsumer().catch(() => {
  // If MQ isn't configured, allow server to still operate.
});
