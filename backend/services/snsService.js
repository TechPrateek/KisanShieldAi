/**
 * Optional Amazon SNS notification helper.
 * Disabled by default (ENABLE_SNS=false) to prevent unintended AWS charges.
 */

function isSnsEnabled() {
  return process.env.ENABLE_SNS === 'true' && Boolean(process.env.SNS_TOPIC_ARN);
}

async function subscribeEmailWithConsent({ email, consentGiven }) {
  if (!consentGiven) {
    return {
      ok: false,
      status: 'consent_required',
      message: 'Explicit user consent is required before subscribing to weather alerts.',
    };
  }

  const cleaned = String(email || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) {
    return {
      ok: false,
      status: 'invalid_email',
      message: 'Please provide a valid email address for SNS subscription verification.',
    };
  }

  if (!isSnsEnabled()) {
    return {
      ok: true,
      mode: 'disabled-by-default',
      status: 'saved_locally_sns_disabled',
      message: 'Preference recorded locally. Amazon SNS is disabled by default (ENABLE_SNS=false) to avoid cloud charges.',
    };
  }

  const { SNSClient, SubscribeCommand } = require('@aws-sdk/client-sns');
  const client = new SNSClient({ region: process.env.AWS_REGION || 'ap-south-1' });
  const result = await client.send(new SubscribeCommand({
    TopicArn: process.env.SNS_TOPIC_ARN,
    Protocol: 'email',
    Endpoint: cleaned,
    ReturnSubscriptionArn: true,
  }));

  return {
    ok: true,
    mode: 'amazon-sns',
    status: 'pending_confirmation',
    subscriptionArn: result.SubscriptionArn || 'pending confirmation',
    message: 'Verification email sent via Amazon SNS. Please confirm the link in your inbox.',
  };
}

async function publishWeatherAlert({ subject, message }) {
  if (!isSnsEnabled()) {
    return { sent: false, reason: 'ENABLE_SNS is false (disabled by default)' };
  }

  const { SNSClient, PublishCommand } = require('@aws-sdk/client-sns');
  const client = new SNSClient({ region: process.env.AWS_REGION || 'ap-south-1' });
  const res = await client.send(new PublishCommand({
    TopicArn: process.env.SNS_TOPIC_ARN,
    Subject: String(subject || 'KisanShield Weather Alert').slice(0, 100),
    Message: String(message || ''),
  }));

  return { sent: true, messageId: res.MessageId };
}

module.exports = {
  isSnsEnabled,
  subscribeEmailWithConsent,
  publishWeatherAlert,
};
