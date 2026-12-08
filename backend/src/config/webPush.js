import "dotenv/config";
import * as webPushModule from "web-push";

const webPush = webPushModule.default ?? webPushModule;

const publicKey = process.env.VAPID_PUBLIC_KEY;
const privateKey = process.env.VAPID_PRIVATE_KEY;
const subject = process.env.VAPID_SUBJECT;

if (!publicKey || !privateKey || !subject) {
  throw new Error("VAPID configuration is missing");
}

webPush.setVapidDetails(
  subject,
  publicKey,
  privateKey
);

export default webPush;